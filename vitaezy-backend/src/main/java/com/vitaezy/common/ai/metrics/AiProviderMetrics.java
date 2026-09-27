package com.vitaezy.common.ai.metrics;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Thread-safe in-memory metrics tracker for AI provider usage.
 * Records success/failure counts and fallback events per provider.
 */
public class AiProviderMetrics {

    private final ConcurrentHashMap<String, ProviderStats> stats = new ConcurrentHashMap<>();

    /**
     * Records a successful AI call for the given provider.
     *
     * @param provider the provider name
     */
    public void recordSuccess(String provider) {
        getOrCreate(provider).recordSuccess();
    }

    /**
     * Records a failed AI call for the given provider.
     *
     * @param provider     the provider name
     * @param errorMessage the error message from the failure
     */
    public void recordFailure(String provider, String errorMessage) {
        getOrCreate(provider).recordFailure(errorMessage);
    }

    /**
     * Records that this provider was used as a fallback target.
     *
     * @param provider the provider name
     */
    public void recordFallbackHit(String provider) {
        getOrCreate(provider).recordFallbackHit();
    }

    /**
     * Returns an immutable snapshot of all provider statistics.
     *
     * @return map of provider name to its stats snapshot
     */
    public Map<String, ProviderStatsSnapshot> getSnapshot() {
        Map<String, ProviderStatsSnapshot> result = new LinkedHashMap<>();
        stats.forEach((name, s) -> result.put(name, s.snapshot()));
        return result;
    }

    private ProviderStats getOrCreate(String provider) {
        return stats.computeIfAbsent(provider, k -> new ProviderStats());
    }

    /** Internal mutable state holder for a single provider's metrics. */
    static class ProviderStats {
        private final AtomicLong totalCalls = new AtomicLong();
        private final AtomicLong successCount = new AtomicLong();
        private final AtomicLong failureCount = new AtomicLong();
        private final AtomicLong fallbackHitCount = new AtomicLong();
        private volatile Instant lastSuccessAt;
        private volatile Instant lastFailureAt;
        private volatile String lastErrorMessage;

        void recordSuccess() {
            totalCalls.incrementAndGet();
            successCount.incrementAndGet();
            lastSuccessAt = Instant.now();
        }

        void recordFailure(String errorMessage) {
            totalCalls.incrementAndGet();
            failureCount.incrementAndGet();
            lastFailureAt = Instant.now();
            this.lastErrorMessage = errorMessage;
        }

        void recordFallbackHit() {
            fallbackHitCount.incrementAndGet();
        }

        ProviderStatsSnapshot snapshot() {
            long total = totalCalls.get();
            long success = successCount.get();
            String rate = total > 0
                    ? String.format("%.1f%%", (success * 100.0) / total)
                    : "N/A";
            return new ProviderStatsSnapshot(
                    total, success, failureCount.get(), fallbackHitCount.get(),
                    rate, lastSuccessAt, lastFailureAt, lastErrorMessage
            );
        }
    }

    /**
     * Immutable snapshot of a provider's metrics at a point in time.
     *
     * @param totalCalls       total number of AI calls made to this provider
     * @param successCount     number of successful calls
     * @param failureCount     number of failed calls
     * @param fallbackHitCount number of times this provider was used as a fallback
     * @param successRate      human-readable success rate percentage
     * @param lastSuccessAt    timestamp of last successful call
     * @param lastFailureAt    timestamp of last failed call
     * @param lastErrorMessage the error message from the most recent failure
     */
    public record ProviderStatsSnapshot(
            long totalCalls,
            long successCount,
            long failureCount,
            long fallbackHitCount,
            String successRate,
            Instant lastSuccessAt,
            Instant lastFailureAt,
            String lastErrorMessage
    ) {}
}
