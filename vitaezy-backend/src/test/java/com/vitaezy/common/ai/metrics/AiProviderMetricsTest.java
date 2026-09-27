package com.vitaezy.common.ai.metrics;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;

class AiProviderMetricsTest {

    private AiProviderMetrics metrics;

    @BeforeEach
    void setUp() {
        metrics = new AiProviderMetrics();
    }

    @Test
    @DisplayName("recordSuccess increments totalCalls and successCount")
    void recordSuccessIncrements() {
        metrics.recordSuccess("gemini");
        metrics.recordSuccess("gemini");

        var snapshot = metrics.getSnapshot().get("gemini");
        assertNotNull(snapshot);
        assertEquals(2, snapshot.totalCalls());
        assertEquals(2, snapshot.successCount());
        assertEquals(0, snapshot.failureCount());
        assertNotNull(snapshot.lastSuccessAt());
        assertNull(snapshot.lastFailureAt());
    }

    @Test
    @DisplayName("recordFailure increments totalCalls and failureCount and stores error message")
    void recordFailureIncrements() {
        metrics.recordFailure("groq", "429 Too Many Requests");

        var snapshot = metrics.getSnapshot().get("groq");
        assertNotNull(snapshot);
        assertEquals(1, snapshot.totalCalls());
        assertEquals(0, snapshot.successCount());
        assertEquals(1, snapshot.failureCount());
        assertEquals("429 Too Many Requests", snapshot.lastErrorMessage());
        assertNotNull(snapshot.lastFailureAt());
    }

    @Test
    @DisplayName("recordFallbackHit increments fallbackHitCount")
    void recordFallbackHitIncrements() {
        metrics.recordFallbackHit("groq");
        metrics.recordFallbackHit("groq");

        var snapshot = metrics.getSnapshot().get("groq");
        assertNotNull(snapshot);
        assertEquals(2, snapshot.fallbackHitCount());
    }

    @Test
    @DisplayName("successRate is calculated correctly")
    void successRateCalculation() {
        metrics.recordSuccess("gemini");
        metrics.recordSuccess("gemini");
        metrics.recordFailure("gemini", "error");

        var snapshot = metrics.getSnapshot().get("gemini");
        assertEquals("66.7%", snapshot.successRate());
    }

    @Test
    @DisplayName("unknown provider returns empty snapshot")
    void unknownProviderReturnsNull() {
        var snapshot = metrics.getSnapshot().get("unknown");
        assertNull(snapshot);
    }

    @Test
    @DisplayName("successRate is N/A when no calls have been made")
    void successRateNAWhenNoCalls() {
        metrics.recordFallbackHit("gemini");

        var snapshot = metrics.getSnapshot().get("gemini");
        assertNotNull(snapshot);
        assertEquals(0, snapshot.totalCalls());
        assertEquals("N/A", snapshot.successRate());
    }

    @Test
    @DisplayName("concurrent access is thread-safe")
    void concurrentAccess() throws Exception {
        int threadCount = 50;
        int operationsPerThread = 100;
        ExecutorService executor = Executors.newFixedThreadPool(threadCount);
        CountDownLatch latch = new CountDownLatch(threadCount);

        for (int i = 0; i < threadCount; i++) {
            executor.submit(() -> {
                try {
                    for (int j = 0; j < operationsPerThread; j++) {
                        metrics.recordSuccess("gemini");
                        metrics.recordFailure("gemini", "error");
                    }
                } finally {
                    latch.countDown();
                }
            });
        }

        latch.await();
        executor.shutdown();

        var snapshot = metrics.getSnapshot().get("gemini");
        long expectedTotal = (long) threadCount * operationsPerThread * 2;
        long expectedSuccess = (long) threadCount * operationsPerThread;
        long expectedFailure = (long) threadCount * operationsPerThread;

        assertEquals(expectedTotal, snapshot.totalCalls());
        assertEquals(expectedSuccess, snapshot.successCount());
        assertEquals(expectedFailure, snapshot.failureCount());
    }
}
