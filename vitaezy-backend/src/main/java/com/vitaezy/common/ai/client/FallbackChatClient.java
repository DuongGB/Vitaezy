package com.vitaezy.common.ai.client;

import com.vitaezy.common.ai.metrics.AiProviderMetrics;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

/**
 * A ChatClient wrapper that implements a fallback chain pattern.
 * Tries each provider in order; on provider-level failure, automatically
 * falls back to the next provider in the chain.
 *
 * <p>This class is thread-safe and can be shared across request threads.</p>
 */
@Slf4j
public class FallbackChatClient {

    private final String chainName;
    private final List<ProviderEntry> providerChain;
    private final boolean fallbackOnAllErrors;
    private final AiProviderMetrics metrics;

    /**
     * Creates a new FallbackChatClient with the given provider chain.
     *
     * @param chainName           human-readable name for this chain (for logging)
     * @param providerChain       ordered list of providers to try
     * @param fallbackOnAllErrors if true, any exception triggers fallback
     * @param metrics             the metrics tracker
     * @throws IllegalArgumentException if providerChain is null or empty
     */
    public FallbackChatClient(String chainName,
                               List<ProviderEntry> providerChain,
                               boolean fallbackOnAllErrors,
                               AiProviderMetrics metrics) {
        if (providerChain == null || providerChain.isEmpty()) {
            throw new IllegalArgumentException("Provider chain must have at least one entry");
        }
        this.chainName = chainName;
        this.providerChain = List.copyOf(providerChain);
        this.fallbackOnAllErrors = fallbackOnAllErrors;
        this.metrics = metrics;
    }

    /**
     * Executes the given action against the provider chain.
     * Tries each provider in order; on qualifying failure, falls back to the next.
     *
     * @param action a function that takes a ChatClient and returns a result
     * @param <T>    the return type
     * @return the result from the first successful provider
     * @throws AiProviderExhaustedException if all providers fail with qualifying errors
     * @throws RuntimeException if a non-qualifying error occurs (thrown immediately, no fallback)
     */
    public <T> T call(Function<ChatClient, T> action) {
        List<String> attempted = new ArrayList<>();
        Map<String, String> errors = new LinkedHashMap<>();

        for (int i = 0; i < providerChain.size(); i++) {
            ProviderEntry entry = providerChain.get(i);
            attempted.add(entry.name());

            try {
                T result = action.apply(entry.chatClient());
                metrics.recordSuccess(entry.name());
                if (i > 0) {
                    metrics.recordFallbackHit(entry.name());
                    log.info("[{}] Fallback to '{}' succeeded (primary was '{}')",
                            chainName, entry.name(), providerChain.getFirst().name());
                }
                return result;
            } catch (Exception e) {
                String errorMsg = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
                errors.put(entry.name(), errorMsg);
                metrics.recordFailure(entry.name(), errorMsg);

                boolean isLastProvider = (i >= providerChain.size() - 1);
                boolean shouldFallback = !isLastProvider
                        && (fallbackOnAllErrors || AiErrorClassifier.isProviderError(e));

                if (shouldFallback) {
                    log.warn("[{}] Provider '{}' failed ({}). Falling back to '{}'...",
                            chainName, entry.name(), errorMsg, providerChain.get(i + 1).name());
                } else if (!isLastProvider) {
                    // Non-qualifying error on a non-last provider — throw immediately
                    log.error("[{}] Provider '{}' failed with non-fallback error: {}",
                            chainName, entry.name(), errorMsg);
                    throw e;
                } else if (!fallbackOnAllErrors && !AiErrorClassifier.isProviderError(e)) {
                    // Non-qualifying error on the last provider — throw original error rather than masking as exhausted
                    log.error("[{}] Last provider '{}' failed with non-fallback error: {}",
                            chainName, entry.name(), errorMsg);
                    throw e;
                } else {
                    // Last provider failed
                    log.error("[{}] All providers exhausted. Last provider '{}' failed: {}",
                            chainName, entry.name(), errorMsg);
                }
            }
        }

        throw new AiProviderExhaustedException(
                String.format("[%s] All %d AI providers failed", chainName, providerChain.size()),
                attempted,
                errors
        );
    }

    /** Returns the chain name for logging/diagnostics. */
    public String getChainName() {
        return chainName;
    }

    /** Returns the number of providers in the chain. */
    public int getChainSize() {
        return providerChain.size();
    }
}
