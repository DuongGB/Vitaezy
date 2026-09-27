package com.vitaezy.common.ai.config;

import com.vitaezy.common.ai.client.ChatClientFactory;
import com.vitaezy.common.ai.client.FallbackChatClient;
import com.vitaezy.common.ai.metrics.AiProviderMetrics;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

import java.util.List;

/**
 * Auto-configuration that registers FallbackChatClient beans for each
 * AI use-case chain, plus a backward-compatible default ChatClient.
 */
@Configuration
@EnableConfigurationProperties(AiFallbackProperties.class)
@Slf4j
public class AiClientAutoConfiguration {

    /**
     * Creates the shared AiProviderMetrics bean if not already defined.
     *
     * @return a new AiProviderMetrics instance
     */
    @Bean
    @ConditionalOnMissingBean
    public AiProviderMetrics aiProviderMetrics() {
        return new AiProviderMetrics();
    }

    /**
     * FallbackChatClient for the CV parser module.
     * Chain: configured under app.ai.chains.cv-parser
     */
    @Bean("cvParserAiClient")
    public FallbackChatClient cvParserAiClient(ChatClientFactory factory,
                                                AiFallbackProperties config,
                                                AiProviderMetrics metrics) {
        return factory.createFallbackClient("cv-parser", config, metrics);
    }

    /**
     * FallbackChatClient for the content rewriter service.
     * Chain: configured under app.ai.chains.content-rewriter
     */
    @Bean("contentRewriterAiClient")
    public FallbackChatClient contentRewriterAiClient(ChatClientFactory factory,
                                                       AiFallbackProperties config,
                                                       AiProviderMetrics metrics) {
        return factory.createFallbackClient("content-rewriter", config, metrics);
    }

    /**
     * FallbackChatClient for the skill suggester service.
     * Chain: configured under app.ai.chains.skill-suggester
     */
    @Bean("skillSuggesterAiClient")
    public FallbackChatClient skillSuggesterAiClient(ChatClientFactory factory,
                                                      AiFallbackProperties config,
                                                      AiProviderMetrics metrics) {
        return factory.createFallbackClient("skill-suggester", config, metrics);
    }

    /**
     * FallbackChatClient for the JD matcher service.
     * Chain: configured under app.ai.chains.jd-matcher
     */
    @Bean("jdMatcherAiClient")
    public FallbackChatClient jdMatcherAiClient(ChatClientFactory factory,
                                                 AiFallbackProperties config,
                                                 AiProviderMetrics metrics) {
        return factory.createFallbackClient("jd-matcher", config, metrics);
    }

    /**
     * Backward-compatible default ChatClient bean.
     * Uses the primary provider from the default chain.
     * Any existing code injecting plain {@code ChatClient} will still work.
     */
    @Bean
    @Primary
    public ChatClient defaultChatClient(ChatClientFactory factory,
                                         AiFallbackProperties config) {
        List<String> defaultChain = config.resolveChain("default");
        String primaryName = defaultChain.isEmpty() ? "gemini" : defaultChain.getFirst();
        AiProviderProperties primaryProps = config.providers().get(primaryName);

        if (primaryProps == null || !primaryProps.enabled()
                || primaryProps.apiKey() == null || primaryProps.apiKey().isBlank()) {
            log.warn("Primary provider '{}' not available; searching for first valid provider",
                    primaryName);
            return config.providers().entrySet().stream()
                    .filter(e -> e.getValue().enabled()
                            && e.getValue().apiKey() != null
                            && !e.getValue().apiKey().isBlank())
                    .findFirst()
                    .map(e -> factory.createForProvider(e.getKey(), e.getValue()))
                    .orElseThrow(() -> new IllegalStateException(
                            "No AI providers configured with valid API keys"));
        }

        return factory.createForProvider(primaryName, primaryProps);
    }
}
