package com.vitaezy.common.ai.client;

import com.vitaezy.common.ai.config.AiFallbackProperties;
import com.vitaezy.common.ai.config.AiProviderProperties;
import com.vitaezy.common.ai.metrics.AiProviderMetrics;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.ai.openai.OpenAiChatOptions;
import org.springframework.ai.openai.api.OpenAiApi;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * Factory for creating ChatClient instances and FallbackChatClient chains.
 * Each ChatClient is configured programmatically for a specific AI provider
 * using the OpenAI-compatible API format.
 */
@Component
@Slf4j
public class ChatClientFactory {

    private final java.util.concurrent.ConcurrentHashMap<String, ChatClient> providerClients =
            new java.util.concurrent.ConcurrentHashMap<>();

    /**
     * Creates or retrieves a cached ChatClient configured for a specific AI provider.
     * Reuses underlying HTTP connection pools across different fallback chains.
     *
     * @param providerName human-readable provider name (for logging)
     * @param props        the provider's configuration properties
     * @return a configured ChatClient instance
     */
    public ChatClient createForProvider(String providerName, AiProviderProperties props) {
        return providerClients.computeIfAbsent(providerName, name -> {
            log.info("Creating ChatClient for provider '{}' (model: {}, baseUrl: {})",
                    name, props.model(), props.baseUrl());

            var openAiApi = new OpenAiApi(props.baseUrl(), props.apiKey());

            var chatModel = new OpenAiChatModel(openAiApi, OpenAiChatOptions.builder()
                    .withModel(props.model())
                    .withTemperature(props.temperature().floatValue())
                    .withMaxTokens(props.maxTokens())
                    .build());

            return ChatClient.builder(chatModel).build();
        });
    }

    /**
     * Creates a FallbackChatClient for the given chain name.
     * Resolves the chain from config, filters out disabled/unconfigured providers,
     * and builds the ordered provider chain.
     *
     * @param chainName the chain name (maps to app.ai.chains.{chainName})
     * @param config    the global AI fallback configuration
     * @param metrics   the metrics tracker
     * @return a configured FallbackChatClient
     * @throws IllegalStateException if no valid providers are available
     */
    public FallbackChatClient createFallbackClient(String chainName,
                                                    AiFallbackProperties config,
                                                    AiProviderMetrics metrics) {
        List<String> chainProviderNames = config.resolveChain(chainName);

        if (chainProviderNames.isEmpty()) {
            throw new IllegalStateException(
                    "No providers configured for chain '" + chainName + "' and no 'default' chain found");
        }

        List<ProviderEntry> entries = new ArrayList<>();
        for (String name : chainProviderNames) {
            AiProviderProperties props = config.providers().get(name);
            if (props == null) {
                log.warn("Provider '{}' referenced in chain '{}' not found in config, skipping",
                        name, chainName);
                continue;
            }
            if (!props.enabled()) {
                log.info("Provider '{}' in chain '{}' is disabled, skipping", name, chainName);
                continue;
            }
            if (props.apiKey() == null || props.apiKey().isBlank()) {
                log.warn("Provider '{}' in chain '{}' has no API key, skipping", name, chainName);
                continue;
            }
            entries.add(new ProviderEntry(name, createForProvider(name, props)));
        }

        if (entries.isEmpty()) {
            throw new IllegalStateException(
                    "No valid providers available for chain '" + chainName + "' after filtering");
        }

        log.info("Created fallback chain '{}' with providers: {}",
                chainName, entries.stream().map(ProviderEntry::name).toList());

        return new FallbackChatClient(chainName, entries, config.fallbackOnAllErrors(), metrics);
    }
}
