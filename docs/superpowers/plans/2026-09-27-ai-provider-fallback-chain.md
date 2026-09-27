# AI Provider Fallback Chain — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a per-request AI provider fallback chain (Gemini → Groq → OpenRouter) with per-use-case configuration and observability.

**Architecture:** `FallbackChatClient` wraps multiple `ChatClient` instances in a priority-ordered chain. On provider-level failure (429, 5xx, timeout), it automatically tries the next provider. Each AI service (`CvParser`, `ContentRewriter`, `SkillSuggester`, `JdMatcher`) injects a `FallbackChatClient` configured via YAML. An Actuator endpoint exposes provider health metrics.

**Tech Stack:** Spring Boot 3.3.4, Java 21, Spring AI 1.0.0-M2 (OpenAI-compatible), Gradle

**Spec:** `docs/superpowers/specs/2026-09-27-ai-provider-fallback-chain-design.md`

## Global Constraints

- Java 21: Use records, sealed classes, pattern matching where appropriate
- Spring AI 1.0.0-M2: Use `OpenAiApi`, `OpenAiChatModel`, `ChatClient.builder(chatModel)` for programmatic client creation
- All new code in `com.vitaezy.common.ai.*` package (cross-cutting concern)
- Constructor injection only (no `@Autowired`)
- All public methods must have Javadoc
- Code comments in English, user-facing messages in Vietnamese
- No `any` imports or wildcard imports
- Line endings: LF, Encoding: UTF-8

## Review Focus

1. **Empty API key at startup:** If `GROQ_API_KEY` is unset, `ChatClientFactory` should skip that provider gracefully instead of crashing on startup — test in Task 2 step for "skips providers without API key"
2. **Concurrent access to metrics:** Multiple request threads recording success/failure simultaneously — `AiProviderMetrics` must be thread-safe — test in Task 1 with concurrent counter increments
3. **Non-provider error bubbling:** A `NullPointerException` in user's lambda (bad prompt construction) should NOT trigger fallback — it should throw immediately — test in Task 2 "non-fallback error"
4. **Chain with single provider:** When only 1 provider has a valid API key, `FallbackChatClient` should work identically to a plain `ChatClient` — test in Task 2
5. **Spring AI API compatibility:** `OpenAiApi(baseUrl, apiKey)` constructor and `ChatClient.builder(chatModel)` must match the 1.0.0-M2 API surface — verify in Task 3 that beans initialize without error

---

### Task 1: Core Infrastructure — Config Records, Error Classifier, Metrics

**Files:**
- Create: `src/main/java/com/vitaezy/common/ai/config/AiProviderProperties.java`
- Create: `src/main/java/com/vitaezy/common/ai/config/AiFallbackProperties.java`
- Create: `src/main/java/com/vitaezy/common/ai/client/ProviderEntry.java`
- Create: `src/main/java/com/vitaezy/common/ai/client/AiErrorClassifier.java`
- Create: `src/main/java/com/vitaezy/common/ai/client/AiProviderExhaustedException.java`
- Create: `src/main/java/com/vitaezy/common/ai/metrics/AiProviderMetrics.java`
- Test: `src/test/java/com/vitaezy/common/ai/client/AiErrorClassifierTest.java`
- Test: `src/test/java/com/vitaezy/common/ai/metrics/AiProviderMetricsTest.java`

**Interfaces:**
- Consumes: nothing (foundation task)
- Produces:
  - `AiProviderProperties` record: `(String baseUrl, String apiKey, String model, Double temperature, Integer maxTokens, boolean enabled)`
  - `AiFallbackProperties` record: `(boolean fallbackOnAllErrors, Map<String, AiProviderProperties> providers, Map<String, List<String>> chains)` with `List<String> resolveChain(String chainName)`
  - `ProviderEntry` record: `(String name, ChatClient chatClient)`
  - `AiErrorClassifier.isProviderError(Exception e)` → `boolean`
  - `AiProviderExhaustedException(String message, List<String> attemptedProviders, Map<String, String> providerErrors)`
  - `AiProviderMetrics`: `void recordSuccess(String provider)`, `void recordFailure(String provider, String errorMessage)`, `void recordFallbackHit(String provider)`, `Map<String, ProviderStatsSnapshot> getSnapshot()`

- [ ] **Step 1: Create `AiProviderProperties` record**

```java
// src/main/java/com/vitaezy/common/ai/config/AiProviderProperties.java
package com.vitaezy.common.ai.config;

/**
 * Configuration properties for a single AI provider.
 *
 * @param baseUrl     the OpenAI-compatible base URL for this provider
 * @param apiKey      the API key for authentication
 * @param model       the model identifier to use
 * @param temperature the temperature for generation (0.0 - 2.0)
 * @param maxTokens   the maximum number of tokens to generate
 * @param enabled     whether this provider is enabled
 */
public record AiProviderProperties(
        String baseUrl,
        String apiKey,
        String model,
        Double temperature,
        Integer maxTokens,
        boolean enabled
) {
    /** Provides sensible defaults for optional fields. */
    public AiProviderProperties {
        if (temperature == null) temperature = 0.1;
        if (maxTokens == null) maxTokens = 4096;
    }
}
```

- [ ] **Step 2: Create `AiFallbackProperties` record**

```java
// src/main/java/com/vitaezy/common/ai/config/AiFallbackProperties.java
package com.vitaezy.common.ai.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;
import java.util.Map;

/**
 * Root configuration properties for the AI provider fallback chain.
 * Binds to the {@code app.ai} prefix in application.yml.
 *
 * @param fallbackOnAllErrors if true, any exception triggers fallback; if false, only provider errors do
 * @param providers           map of provider name to its configuration
 * @param chains              map of chain name to ordered list of provider names
 */
@ConfigurationProperties(prefix = "app.ai")
public record AiFallbackProperties(
        boolean fallbackOnAllErrors,
        Map<String, AiProviderProperties> providers,
        Map<String, List<String>> chains
) {
    /** Ensures non-null collections. */
    public AiFallbackProperties {
        if (providers == null) providers = Map.of();
        if (chains == null) chains = Map.of();
    }

    /**
     * Resolves the provider chain for a given chain name.
     * Falls back to the "default" chain if the specific chain is not found.
     *
     * @param chainName the chain name to resolve
     * @return ordered list of provider names
     */
    public List<String> resolveChain(String chainName) {
        return chains.getOrDefault(chainName, chains.getOrDefault("default", List.of()));
    }
}
```

- [ ] **Step 3: Create `ProviderEntry` record**

```java
// src/main/java/com/vitaezy/common/ai/client/ProviderEntry.java
package com.vitaezy.common.ai.client;

import org.springframework.ai.chat.client.ChatClient;

/**
 * Associates a provider name with its configured ChatClient instance.
 *
 * @param name       the provider identifier (e.g., "gemini", "groq", "openrouter")
 * @param chatClient the ChatClient configured for this provider
 */
public record ProviderEntry(String name, ChatClient chatClient) {}
```

- [ ] **Step 4: Create `AiErrorClassifier`**

```java
// src/main/java/com/vitaezy/common/ai/client/AiErrorClassifier.java
package com.vitaezy.common.ai.client;

import java.io.IOException;
import java.net.ConnectException;
import java.net.SocketTimeoutException;

import org.springframework.web.client.RestClientException;

/**
 * Utility class that classifies exceptions to determine whether they qualify
 * for fallback to the next AI provider in the chain.
 *
 * <p>Provider errors (rate limits, server errors, timeouts) trigger fallback.
 * Client errors (400, 401, 403) and application-level errors do not.</p>
 */
public final class AiErrorClassifier {

    private AiErrorClassifier() {
        // Utility class — no instantiation
    }

    /**
     * Determines if the given exception is a provider-side error that qualifies
     * for fallback to the next provider.
     *
     * @param e the exception to classify
     * @return true if fallback should be attempted
     */
    public static boolean isProviderError(Exception e) {
        String message = extractFullMessage(e);

        // HTTP 429 — rate limit / quota exhausted
        if (containsAny(message, "429", "resource_exhausted", "quota", "rate_limit", "rate limit")) {
            return true;
        }

        // HTTP 5xx — server-side errors
        if (containsAny(message, "500", "502", "503", "504",
                "internal server error", "bad gateway", "service unavailable", "gateway timeout")) {
            return true;
        }

        // Connection / timeout errors
        if (e instanceof SocketTimeoutException
                || e instanceof ConnectException
                || containsAny(message, "timed out", "connection refused", "connection reset")) {
            return true;
        }

        // RestClientException wrapping I/O error
        if (e instanceof RestClientException && e.getCause() instanceof IOException) {
            return true;
        }

        return false;
    }

    private static String extractFullMessage(Exception e) {
        StringBuilder sb = new StringBuilder();
        Throwable current = e;
        while (current != null) {
            if (current.getMessage() != null) {
                sb.append(current.getMessage()).append(" ");
            }
            current = current.getCause();
        }
        return sb.toString().toLowerCase();
    }

    private static boolean containsAny(String text, String... keywords) {
        if (text == null) return false;
        for (String keyword : keywords) {
            if (text.contains(keyword)) return true;
        }
        return false;
    }
}
```

- [ ] **Step 5: Create `AiProviderExhaustedException`**

```java
// src/main/java/com/vitaezy/common/ai/client/AiProviderExhaustedException.java
package com.vitaezy.common.ai.client;

import java.util.List;
import java.util.Map;

/**
 * Thrown when all AI providers in a fallback chain have been exhausted
 * without a successful response.
 */
public class AiProviderExhaustedException extends RuntimeException {

    private final List<String> attemptedProviders;
    private final Map<String, String> providerErrors;

    /**
     * Creates a new exception indicating all providers failed.
     *
     * @param message            descriptive error message
     * @param attemptedProviders ordered list of providers that were attempted
     * @param providerErrors     map of provider name to its error message
     */
    public AiProviderExhaustedException(String message,
                                         List<String> attemptedProviders,
                                         Map<String, String> providerErrors) {
        super(message);
        this.attemptedProviders = List.copyOf(attemptedProviders);
        this.providerErrors = Map.copyOf(providerErrors);
    }

    /** Returns the ordered list of providers that were attempted. */
    public List<String> getAttemptedProviders() {
        return attemptedProviders;
    }

    /** Returns a map of provider name to its error message. */
    public Map<String, String> getProviderErrors() {
        return providerErrors;
    }
}
```

- [ ] **Step 6: Create `AiProviderMetrics`**

```java
// src/main/java/com/vitaezy/common/ai/metrics/AiProviderMetrics.java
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
```

- [ ] **Step 7: Write `AiErrorClassifierTest`**

```java
// src/test/java/com/vitaezy/common/ai/client/AiErrorClassifierTest.java
package com.vitaezy.common.ai.client;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClientException;

import java.io.IOException;
import java.net.ConnectException;
import java.net.SocketTimeoutException;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AiErrorClassifierTest {

    @Test
    @DisplayName("HTTP 429 rate limit should be classified as provider error")
    void rateLimitIsProviderError() {
        Exception ex = new RuntimeException("429 Too Many Requests");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("RESOURCE_EXHAUSTED should be classified as provider error")
    void resourceExhaustedIsProviderError() {
        Exception ex = new RuntimeException("RESOURCE_EXHAUSTED: quota exceeded");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("HTTP 500 should be classified as provider error")
    void http500IsProviderError() {
        Exception ex = new RuntimeException("500 Internal Server Error");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("HTTP 502 Bad Gateway should be classified as provider error")
    void http502IsProviderError() {
        Exception ex = new RuntimeException("502 Bad Gateway");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("HTTP 503 Service Unavailable should be classified as provider error")
    void http503IsProviderError() {
        Exception ex = new RuntimeException("503 Service Unavailable");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("SocketTimeoutException should be classified as provider error")
    void socketTimeoutIsProviderError() {
        Exception ex = new SocketTimeoutException("Read timed out");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("ConnectException should be classified as provider error")
    void connectExceptionIsProviderError() {
        Exception ex = new ConnectException("Connection refused");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("RestClientException wrapping IOException should be provider error")
    void restClientWithIoExceptionIsProviderError() {
        Exception ex = new RestClientException("I/O error", new IOException("Connection reset"));
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("HTTP 400 Bad Request should NOT be classified as provider error")
    void http400IsNotProviderError() {
        Exception ex = new RuntimeException("400 Bad Request: invalid prompt format");
        assertFalse(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("HTTP 401 Unauthorized should NOT be classified as provider error")
    void http401IsNotProviderError() {
        Exception ex = new RuntimeException("401 Unauthorized: invalid API key");
        assertFalse(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("NullPointerException should NOT be classified as provider error")
    void npeIsNotProviderError() {
        Exception ex = new NullPointerException("something was null");
        assertFalse(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("Generic IllegalArgumentException should NOT be classified as provider error")
    void illegalArgIsNotProviderError() {
        Exception ex = new IllegalArgumentException("Raw text cannot be null");
        assertFalse(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("Nested exception with 429 in cause should be classified as provider error")
    void nestedExceptionWith429InCause() {
        Exception cause = new RuntimeException("RESOURCE_EXHAUSTED: quota limit");
        Exception wrapper = new RuntimeException("AI call failed", cause);
        assertTrue(AiErrorClassifier.isProviderError(wrapper));
    }

    @Test
    @DisplayName("Exception with null message should not crash and return false")
    void nullMessageDoesNotCrash() {
        Exception ex = new RuntimeException((String) null);
        assertFalse(AiErrorClassifier.isProviderError(ex));
    }
}
```

- [ ] **Step 8: Run `AiErrorClassifierTest` to verify it passes**

Run: `cd vitaezy-backend && ./gradlew test --tests "com.vitaezy.common.ai.client.AiErrorClassifierTest" --info`
Expected: All 14 tests PASS

- [ ] **Step 9: Write `AiProviderMetricsTest`**

```java
// src/test/java/com/vitaezy/common/ai/metrics/AiProviderMetricsTest.java
package com.vitaezy.common.ai.metrics;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Map;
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
```

- [ ] **Step 10: Run `AiProviderMetricsTest` to verify it passes**

Run: `cd vitaezy-backend && ./gradlew test --tests "com.vitaezy.common.ai.metrics.AiProviderMetricsTest" --info`
Expected: All 7 tests PASS

- [ ] **Step 11: Commit**

```bash
git add src/main/java/com/vitaezy/common/ai/ src/test/java/com/vitaezy/common/ai/
git commit -m "feat(ai): add core infrastructure for AI provider fallback chain

- AiFallbackProperties and AiProviderProperties config records
- ProviderEntry record for name+client pairing
- AiErrorClassifier for provider error classification
- AiProviderExhaustedException for chain exhaustion
- AiProviderMetrics with thread-safe counters
- Unit tests for error classifier and metrics"
```

---

### Task 2: FallbackChatClient + ChatClientFactory

**Files:**
- Create: `src/main/java/com/vitaezy/common/ai/client/FallbackChatClient.java`
- Create: `src/main/java/com/vitaezy/common/ai/client/ChatClientFactory.java`
- Test: `src/test/java/com/vitaezy/common/ai/client/FallbackChatClientTest.java`
- Test: `src/test/java/com/vitaezy/common/ai/client/ChatClientFactoryTest.java`

**Interfaces:**
- Consumes:
  - `ProviderEntry(String name, ChatClient chatClient)` from Task 1
  - `AiErrorClassifier.isProviderError(Exception e)` from Task 1
  - `AiProviderExhaustedException(String, List<String>, Map<String, String>)` from Task 1
  - `AiProviderMetrics.recordSuccess(String)`, `.recordFailure(String, String)`, `.recordFallbackHit(String)` from Task 1
  - `AiFallbackProperties.resolveChain(String)`, `.providers()`, `.fallbackOnAllErrors()` from Task 1
  - `AiProviderProperties.baseUrl()`, `.apiKey()`, `.model()`, `.temperature()`, `.maxTokens()`, `.enabled()` from Task 1
- Produces:
  - `FallbackChatClient`: `<T> T call(Function<ChatClient, T> action)`, `String getChainName()`, `int getChainSize()`
  - `ChatClientFactory`: `ChatClient createForProvider(String providerName, AiProviderProperties props)`, `FallbackChatClient createFallbackClient(String chainName, AiFallbackProperties config, AiProviderMetrics metrics)`

- [ ] **Step 1: Create `FallbackChatClient`**

```java
// src/main/java/com/vitaezy/common/ai/client/FallbackChatClient.java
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
     * @param chainName          human-readable name for this chain (for logging)
     * @param providerChain      ordered list of providers to try
     * @param fallbackOnAllErrors if true, any exception triggers fallback
     * @param metrics            the metrics tracker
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
```

- [ ] **Step 2: Create `ChatClientFactory`**

```java
// src/main/java/com/vitaezy/common/ai/client/ChatClientFactory.java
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

    /**
     * Creates a ChatClient configured for a specific AI provider.
     *
     * @param providerName human-readable provider name (for logging)
     * @param props        the provider's configuration properties
     * @return a configured ChatClient instance
     */
    public ChatClient createForProvider(String providerName, AiProviderProperties props) {
        log.info("Creating ChatClient for provider '{}' (model: {}, baseUrl: {})",
                providerName, props.model(), props.baseUrl());

        var openAiApi = new OpenAiApi(props.baseUrl(), props.apiKey());

        var chatModel = new OpenAiChatModel(openAiApi, OpenAiChatOptions.builder()
                .withModel(props.model())
                .withTemperature(props.temperature().floatValue())
                .withMaxTokens(props.maxTokens())
                .build());

        return ChatClient.builder(chatModel).build();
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
```

- [ ] **Step 3: Write `FallbackChatClientTest`**

```java
// src/test/java/com/vitaezy/common/ai/client/FallbackChatClientTest.java
package com.vitaezy.common.ai.client;

import com.vitaezy.common.ai.metrics.AiProviderMetrics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;

class FallbackChatClientTest {

    private AiProviderMetrics metrics;

    @BeforeEach
    void setUp() {
        metrics = new AiProviderMetrics();
    }

    @Test
    @DisplayName("Primary succeeds — only primary is called, returns result")
    void primarySucceeds() {
        ChatClient primary = mock(ChatClient.class);
        ChatClient fallback = mock(ChatClient.class);

        FallbackChatClient client = new FallbackChatClient(
                "test-chain",
                List.of(new ProviderEntry("primary", primary), new ProviderEntry("fallback", fallback)),
                false,
                metrics
        );

        String result = client.call(c -> {
            if (c == primary) return "primary-result";
            return "fallback-result";
        });

        assertEquals("primary-result", result);
        assertEquals(1, metrics.getSnapshot().get("primary").successCount());
        // Fallback should not have any calls
        var fallbackStats = metrics.getSnapshot().get("fallback");
        assertEquals(null, fallbackStats);
    }

    @Test
    @DisplayName("Primary fails with provider error — fallback succeeds")
    void primaryFailsFallbackSucceeds() {
        ChatClient primary = mock(ChatClient.class);
        ChatClient fallback = mock(ChatClient.class);

        FallbackChatClient client = new FallbackChatClient(
                "test-chain",
                List.of(new ProviderEntry("primary", primary), new ProviderEntry("fallback", fallback)),
                false,
                metrics
        );

        String result = client.call(c -> {
            if (c == primary) throw new RuntimeException("429 Too Many Requests");
            return "fallback-result";
        });

        assertEquals("fallback-result", result);
        assertEquals(1, metrics.getSnapshot().get("primary").failureCount());
        assertEquals(1, metrics.getSnapshot().get("fallback").successCount());
        assertEquals(1, metrics.getSnapshot().get("fallback").fallbackHitCount());
    }

    @Test
    @DisplayName("All providers fail — throws AiProviderExhaustedException")
    void allProvidersFail() {
        ChatClient p1 = mock(ChatClient.class);
        ChatClient p2 = mock(ChatClient.class);
        ChatClient p3 = mock(ChatClient.class);

        FallbackChatClient client = new FallbackChatClient(
                "test-chain",
                List.of(
                    new ProviderEntry("gemini", p1),
                    new ProviderEntry("groq", p2),
                    new ProviderEntry("openrouter", p3)
                ),
                false,
                metrics
        );

        AiProviderExhaustedException ex = assertThrows(AiProviderExhaustedException.class, () ->
                client.call(c -> {
                    throw new RuntimeException("503 Service Unavailable");
                })
        );

        assertEquals(3, ex.getAttemptedProviders().size());
        assertEquals(List.of("gemini", "groq", "openrouter"), ex.getAttemptedProviders());
        assertEquals(3, ex.getProviderErrors().size());
    }

    @Test
    @DisplayName("Non-provider error — throws immediately without fallback")
    void nonProviderErrorThrowsImmediately() {
        ChatClient primary = mock(ChatClient.class);
        ChatClient fallback = mock(ChatClient.class);

        FallbackChatClient client = new FallbackChatClient(
                "test-chain",
                List.of(new ProviderEntry("primary", primary), new ProviderEntry("fallback", fallback)),
                false,
                metrics
        );

        NullPointerException ex = assertThrows(NullPointerException.class, () ->
                client.call(c -> {
                    if (c == primary) throw new NullPointerException("bad prompt");
                    return "should-not-reach";
                })
        );

        assertEquals("bad prompt", ex.getMessage());
        // Fallback should NOT have been called
        var fallbackStats = metrics.getSnapshot().get("fallback");
        assertEquals(null, fallbackStats);
    }

    @Test
    @DisplayName("fallbackOnAllErrors=true — any error triggers fallback")
    void fallbackOnAllErrorsTriggersForAnyError() {
        ChatClient primary = mock(ChatClient.class);
        ChatClient fallback = mock(ChatClient.class);

        FallbackChatClient client = new FallbackChatClient(
                "test-chain",
                List.of(new ProviderEntry("primary", primary), new ProviderEntry("fallback", fallback)),
                true,  // fallback on ALL errors
                metrics
        );

        String result = client.call(c -> {
            if (c == primary) throw new NullPointerException("any error");
            return "fallback-result";
        });

        assertEquals("fallback-result", result);
        assertEquals(1, metrics.getSnapshot().get("fallback").successCount());
    }

    @Test
    @DisplayName("Single provider chain — works like regular ChatClient")
    void singleProviderChain() {
        ChatClient only = mock(ChatClient.class);

        FallbackChatClient client = new FallbackChatClient(
                "single",
                List.of(new ProviderEntry("only", only)),
                false,
                metrics
        );

        String result = client.call(c -> "direct-result");
        assertEquals("direct-result", result);
        assertEquals(1, client.getChainSize());
    }

    @Test
    @DisplayName("Single provider fails — throws original exception, not AiProviderExhaustedException for non-provider errors")
    void singleProviderFailsWithNonProviderError() {
        ChatClient only = mock(ChatClient.class);

        FallbackChatClient client = new FallbackChatClient(
                "single",
                List.of(new ProviderEntry("only", only)),
                false,
                metrics
        );

        // For a single provider with provider error, it should throw AiProviderExhaustedException
        assertThrows(AiProviderExhaustedException.class, () ->
                client.call(c -> { throw new RuntimeException("503 Service Unavailable"); })
        );
    }

    @Test
    @DisplayName("Empty provider chain throws IllegalArgumentException")
    void emptyChainThrows() {
        assertThrows(IllegalArgumentException.class, () ->
                new FallbackChatClient("empty", List.of(), false, metrics)
        );
    }

    @Test
    @DisplayName("Null provider chain throws IllegalArgumentException")
    void nullChainThrows() {
        assertThrows(IllegalArgumentException.class, () ->
                new FallbackChatClient("null", null, false, metrics)
        );
    }
}
```

- [ ] **Step 4: Run `FallbackChatClientTest` to verify it passes**

Run: `cd vitaezy-backend && ./gradlew test --tests "com.vitaezy.common.ai.client.FallbackChatClientTest" --info`
Expected: All 9 tests PASS

- [ ] **Step 5: Write `ChatClientFactoryTest`**

```java
// src/test/java/com/vitaezy/common/ai/client/ChatClientFactoryTest.java
package com.vitaezy.common.ai.client;

import com.vitaezy.common.ai.config.AiFallbackProperties;
import com.vitaezy.common.ai.config.AiProviderProperties;
import com.vitaezy.common.ai.metrics.AiProviderMetrics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ChatClientFactoryTest {

    private ChatClientFactory factory;
    private AiProviderMetrics metrics;

    @BeforeEach
    void setUp() {
        factory = new ChatClientFactory();
        metrics = new AiProviderMetrics();
    }

    @Test
    @DisplayName("createFallbackClient creates chain with correct provider count")
    void createsChainWithCorrectProviderCount() {
        AiFallbackProperties config = new AiFallbackProperties(
                false,
                Map.of(
                        "gemini", new AiProviderProperties(
                                "https://generativelanguage.googleapis.com/v1beta/openai",
                                "test-gemini-key", "gemini-2.5-flash", 0.1, 4096, true),
                        "groq", new AiProviderProperties(
                                "https://api.groq.com/openai/v1",
                                "test-groq-key", "gpt-oss-20b", 0.1, 4096, true)
                ),
                Map.of("test-chain", List.of("gemini", "groq"))
        );

        FallbackChatClient client = factory.createFallbackClient("test-chain", config, metrics);
        assertEquals(2, client.getChainSize());
        assertEquals("test-chain", client.getChainName());
    }

    @Test
    @DisplayName("createFallbackClient skips disabled providers")
    void skipsDisabledProviders() {
        AiFallbackProperties config = new AiFallbackProperties(
                false,
                Map.of(
                        "gemini", new AiProviderProperties(
                                "https://example.com", "key1", "model1", 0.1, 4096, true),
                        "groq", new AiProviderProperties(
                                "https://example.com", "key2", "model2", 0.1, 4096, false)  // disabled
                ),
                Map.of("default", List.of("gemini", "groq"))
        );

        FallbackChatClient client = factory.createFallbackClient("default", config, metrics);
        assertEquals(1, client.getChainSize());
    }

    @Test
    @DisplayName("createFallbackClient skips providers without API key")
    void skipsProvidersWithoutApiKey() {
        AiFallbackProperties config = new AiFallbackProperties(
                false,
                Map.of(
                        "gemini", new AiProviderProperties(
                                "https://example.com", "valid-key", "model1", 0.1, 4096, true),
                        "groq", new AiProviderProperties(
                                "https://example.com", "", "model2", 0.1, 4096, true),  // empty key
                        "openrouter", new AiProviderProperties(
                                "https://example.com", null, "model3", 0.1, 4096, true)  // null key
                ),
                Map.of("default", List.of("gemini", "groq", "openrouter"))
        );

        FallbackChatClient client = factory.createFallbackClient("default", config, metrics);
        assertEquals(1, client.getChainSize());
    }

    @Test
    @DisplayName("createFallbackClient falls back to 'default' chain when specific chain not found")
    void fallsBackToDefaultChain() {
        AiFallbackProperties config = new AiFallbackProperties(
                false,
                Map.of("gemini", new AiProviderProperties(
                        "https://example.com", "key", "model", 0.1, 4096, true)),
                Map.of("default", List.of("gemini"))
        );

        FallbackChatClient client = factory.createFallbackClient("nonexistent-chain", config, metrics);
        assertNotNull(client);
        assertEquals(1, client.getChainSize());
    }

    @Test
    @DisplayName("createFallbackClient throws when no valid providers remain after filtering")
    void throwsWhenNoValidProviders() {
        AiFallbackProperties config = new AiFallbackProperties(
                false,
                Map.of("gemini", new AiProviderProperties(
                        "https://example.com", "", "model", 0.1, 4096, true)),  // empty key
                Map.of("default", List.of("gemini"))
        );

        assertThrows(IllegalStateException.class, () ->
                factory.createFallbackClient("default", config, metrics)
        );
    }

    @Test
    @DisplayName("createFallbackClient throws when chain references unknown provider")
    void skipsUnknownProviderInChain() {
        AiFallbackProperties config = new AiFallbackProperties(
                false,
                Map.of("gemini", new AiProviderProperties(
                        "https://example.com", "key", "model", 0.1, 4096, true)),
                Map.of("default", List.of("gemini", "unknown-provider"))
        );

        // Should still work — just skips the unknown one
        FallbackChatClient client = factory.createFallbackClient("default", config, metrics);
        assertEquals(1, client.getChainSize());
    }
}
```

- [ ] **Step 6: Run `ChatClientFactoryTest` to verify it passes**

Run: `cd vitaezy-backend && ./gradlew test --tests "com.vitaezy.common.ai.client.ChatClientFactoryTest" --info`
Expected: All 6 tests PASS

- [ ] **Step 7: Commit**

```bash
git add src/main/java/com/vitaezy/common/ai/client/FallbackChatClient.java \
        src/main/java/com/vitaezy/common/ai/client/ChatClientFactory.java \
        src/test/java/com/vitaezy/common/ai/client/FallbackChatClientTest.java \
        src/test/java/com/vitaezy/common/ai/client/ChatClientFactoryTest.java
git commit -m "feat(ai): add FallbackChatClient wrapper and ChatClientFactory

- FallbackChatClient with per-request fallback chain logic
- ChatClientFactory for programmatic ChatClient creation
- Comprehensive unit tests for both components"
```

---

### Task 3: AiClientAutoConfiguration + application.yml Update

**Files:**
- Create: `src/main/java/com/vitaezy/common/ai/config/AiClientAutoConfiguration.java`
- Modify: `src/main/resources/application.yml:53-76` — replace `app.ai.*` section
- Modify: `src/main/resources/application.yml:109-114` — update actuator exposure

**Interfaces:**
- Consumes:
  - `ChatClientFactory.createFallbackClient(String, AiFallbackProperties, AiProviderMetrics)` from Task 2
  - `ChatClientFactory.createForProvider(String, AiProviderProperties)` from Task 2
  - `AiFallbackProperties` from Task 1
  - `AiProviderMetrics` from Task 1
- Produces:
  - `@Bean("cvParserAiClient") FallbackChatClient`
  - `@Bean("contentRewriterAiClient") FallbackChatClient`
  - `@Bean("skillSuggesterAiClient") FallbackChatClient`
  - `@Bean("jdMatcherAiClient") FallbackChatClient`
  - `@Bean @Primary ChatClient defaultChatClient`
  - `@Bean AiProviderMetrics aiProviderMetrics`

- [ ] **Step 1: Create `AiClientAutoConfiguration`**

```java
// src/main/java/com/vitaezy/common/ai/config/AiClientAutoConfiguration.java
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
```

- [ ] **Step 2: Update `application.yml` — replace `spring.ai` and `app.ai` sections**

Replace `src/main/resources/application.yml` lines 53-76 with:

```yaml
  ai:
    retry:
      max-attempts: 1
      backoff:
        initial-interval: 500ms
        multiplier: 1
        max-interval: 500ms
    openai:
      base-url: ${AI_BASE_URL:https://generativelanguage.googleapis.com/v1beta/openai}
      api-key: ${GEMINI_API_KEY:${OPENAI_API_KEY:sk-placeholder}}
      chat:
        completions-path: ${AI_COMPLETIONS_PATH:/chat/completions}
        options:
          model: ${AI_MODEL:gemini-2.5-flash}
          temperature: ${AI_TEMPERATURE:0.1}

app:
  ai:
    fallback-on-all-errors: false
    providers:
      gemini:
        base-url: ${GEMINI_BASE_URL:https://generativelanguage.googleapis.com/v1beta/openai}
        api-key: ${GEMINI_API_KEY:}
        model: ${GEMINI_MODEL:gemini-2.5-flash}
        temperature: 0.1
        max-tokens: 4096
        enabled: true
      groq:
        base-url: ${GROQ_BASE_URL:https://api.groq.com/openai/v1}
        api-key: ${GROQ_API_KEY:}
        model: ${GROQ_MODEL:gpt-oss-20b}
        temperature: 0.1
        max-tokens: 4096
        enabled: true
      openrouter:
        base-url: ${OPENROUTER_BASE_URL:https://openrouter.ai/api/v1}
        api-key: ${OPENROUTER_API_KEY:}
        model: ${OPENROUTER_MODEL:meta-llama/llama-3.1-8b-instruct:free}
        temperature: 0.1
        max-tokens: 4096
        enabled: true
    chains:
      default: [gemini, groq, openrouter]
      cv-parser: [gemini, groq]
      content-rewriter: [gemini, groq, openrouter]
      skill-suggester: [gemini, openrouter]
      jd-matcher: [gemini, groq]
```

- [ ] **Step 3: Update `application.yml` actuator exposure — add `ai-providers`**

Replace line 113 (`include: health,info`) with:

```yaml
        include: health,info,ai-providers
```

- [ ] **Step 4: Verify the application context loads**

Run: `cd vitaezy-backend && ./gradlew bootRun --args='--spring.main.banner-mode=off --server.port=0' 2>&1 | head -50`
Expected: Application context starts without bean creation errors. Look for log lines like `Creating ChatClient for provider 'gemini'` and `Created fallback chain 'cv-parser'`. If GEMINI_API_KEY is not set, expect a startup failure with clear error — this is correct behavior.

- [ ] **Step 5: Commit**

```bash
git add src/main/java/com/vitaezy/common/ai/config/AiClientAutoConfiguration.java \
        src/main/resources/application.yml
git commit -m "feat(ai): add AiClientAutoConfiguration and multi-provider YAML config

- Register FallbackChatClient beans per use-case chain
- Backward-compatible default ChatClient bean
- Multi-provider configuration with Gemini, Groq, OpenRouter
- Per-use-case chain configuration"
```

---

### Task 4: Migrate AI Services + Delete Old Config

**Files:**
- Modify: `src/main/java/com/vitaezy/ai/service/ContentRewriterService.java`
- Modify: `src/main/java/com/vitaezy/ai/service/SkillSuggesterService.java`
- Modify: `src/main/java/com/vitaezy/ai/service/JdMatcherService.java`
- Modify: `src/main/java/com/vitaezy/cvparser/service/CvParserService.java`
- Delete: `src/main/java/com/vitaezy/cvparser/config/AiConfig.java`
- Delete: `src/main/java/com/vitaezy/cvparser/config/AiProperties.java`

**Interfaces:**
- Consumes:
  - `FallbackChatClient.call(Function<ChatClient, T> action)` from Task 2
  - `@Bean("cvParserAiClient")`, `@Bean("contentRewriterAiClient")`, etc. from Task 3
- Produces: No new interfaces — same REST API contracts, same method signatures visible to controllers

- [ ] **Step 1: Migrate `ContentRewriterService`**

Replace `src/main/java/com/vitaezy/ai/service/ContentRewriterService.java` with:

```java
package com.vitaezy.ai.service;

import com.vitaezy.ai.dto.RewriteResult;
import com.vitaezy.ai.dto.RewriteTone;
import com.vitaezy.common.ai.client.FallbackChatClient;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Service that rewrites CV content and suggests bullet points using AI.
 * Uses a fallback chain of AI providers for resilience.
 */
@Service
@Slf4j
public class ContentRewriterService {

    private final FallbackChatClient aiClient;

    @Value("classpath:prompts/content-rewriter.txt")
    private Resource rewriterPrompt;

    /**
     * Creates a new ContentRewriterService.
     *
     * @param aiClient the fallback-enabled AI client for content rewriting
     */
    public ContentRewriterService(@Qualifier("contentRewriterAiClient") FallbackChatClient aiClient) {
        this.aiClient = aiClient;
    }

    /**
     * Rewrites text in the specified tone for CV/resume use.
     *
     * @param originalText the original text to rewrite
     * @param tone         the desired tone
     * @param context      optional context about where the text appears
     * @return the rewritten text result
     */
    public RewriteResult rewrite(String originalText, RewriteTone tone, String context) {
        String userMessage = String.format(
                "Rewrite the following text in a %s tone for a CV/resume. "
                + "Keep the core meaning but make it more compelling. Context: %s\n\nText: %s",
                tone.name(), context != null ? context : "None", originalText);

        return aiClient.call(client ->
                client.prompt()
                        .system(rewriterPrompt)
                        .user(userMessage)
                        .call()
                        .entity(RewriteResult.class)
        );
    }

    /**
     * Suggests bullet points based on a job description and experience text.
     *
     * @param jobDescription the target job description
     * @param experienceText the raw experience text
     * @return a list of suggested bullet points
     */
    public List<String> suggestBulletPoints(String jobDescription, String experienceText) {
        String userMessage = String.format(
                "Given the following job description and raw experience, "
                + "suggest 3-5 impactful bullet points.\n\nJob Description: %s\n\nExperience: %s",
                jobDescription, experienceText);

        return aiClient.call(client ->
                client.prompt()
                        .system("You are an expert resume writer. Generate 3-5 bullet points "
                                + "based on the job description and experience. Return a list of strings in JSON.")
                        .user(userMessage)
                        .call()
                        .entity(new ParameterizedTypeReference<List<String>>() {})
        );
    }
}
```

- [ ] **Step 2: Migrate `SkillSuggesterService`**

Replace `src/main/java/com/vitaezy/ai/service/SkillSuggesterService.java` with:

```java
package com.vitaezy.ai.service;

import com.vitaezy.ai.dto.SkillSuggestions;
import com.vitaezy.common.ai.client.FallbackChatClient;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Service that suggests relevant skills based on user's role and existing skills.
 * Uses a fallback chain of AI providers for resilience.
 */
@Service
@Slf4j
public class SkillSuggesterService {

    private final FallbackChatClient aiClient;

    @Value("classpath:prompts/skill-suggester.txt")
    private Resource skillSuggesterPrompt;

    /**
     * Creates a new SkillSuggesterService.
     *
     * @param aiClient the fallback-enabled AI client for skill suggestion
     */
    public SkillSuggesterService(@Qualifier("skillSuggesterAiClient") FallbackChatClient aiClient) {
        this.aiClient = aiClient;
    }

    /**
     * Suggests new skills based on the user's current role and existing skill set.
     *
     * @param currentRole    the user's current job role
     * @param existingSkills list of skills the user already has
     * @return skill suggestions from the AI
     */
    public SkillSuggestions suggestSkills(String currentRole, List<String> existingSkills) {
        String existingSkillsStr = existingSkills != null ? String.join(", ", existingSkills) : "None";
        String userMessage = String.format(
                "Current Role: %s\nExisting Skills: %s\n\nSuggest new skills based on these details.",
                currentRole, existingSkillsStr);

        return aiClient.call(client ->
                client.prompt()
                        .system(skillSuggesterPrompt)
                        .user(userMessage)
                        .call()
                        .entity(SkillSuggestions.class)
        );
    }
}
```

- [ ] **Step 3: Migrate `JdMatcherService`**

Replace `src/main/java/com/vitaezy/ai/service/JdMatcherService.java` with:

```java
package com.vitaezy.ai.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitaezy.ai.dto.JdMatchResult;
import com.vitaezy.common.ai.client.FallbackChatClient;
import com.vitaezy.cvbuilder.dto.CvDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

/**
 * Service that matches CV content against job descriptions using AI.
 * Uses a fallback chain of AI providers for resilience.
 */
@Service
@Slf4j
public class JdMatcherService {

    private final FallbackChatClient aiClient;
    private final ObjectMapper objectMapper;

    @Value("classpath:prompts/jd-matcher.txt")
    private Resource jdMatcherPrompt;

    /**
     * Creates a new JdMatcherService.
     *
     * @param aiClient     the fallback-enabled AI client for JD matching
     * @param objectMapper the Jackson ObjectMapper for JSON serialization
     */
    public JdMatcherService(@Qualifier("jdMatcherAiClient") FallbackChatClient aiClient,
                             ObjectMapper objectMapper) {
        this.aiClient = aiClient;
        this.objectMapper = objectMapper;
    }

    /**
     * Matches a structured CV DTO against a job description.
     *
     * @param cv             the CV data
     * @param jobDescription the job description text
     * @return the match result with score and analysis
     */
    public JdMatchResult matchCvToJob(CvDto cv, String jobDescription) {
        String cvJson;
        try {
            cvJson = objectMapper.writeValueAsString(cv.sections());
        } catch (JsonProcessingException e) {
            cvJson = cv.toString();
        }
        return matchRawCvToJob(cvJson, jobDescription);
    }

    /**
     * Matches raw CV content text against a job description.
     *
     * @param cvContent      the raw CV content
     * @param jobDescription the job description text
     * @return the match result with score and analysis
     */
    public JdMatchResult matchRawCvToJob(String cvContent, String jobDescription) {
        String userMessage = String.format(
                "Analyze this CV against the Job Description.\n\nJob Description:\n%s\n\nCV Details:\n%s",
                jobDescription, cvContent);

        return aiClient.call(client ->
                client.prompt()
                        .system(jdMatcherPrompt)
                        .user(userMessage)
                        .call()
                        .entity(JdMatchResult.class)
        );
    }
}
```

- [ ] **Step 4: Migrate `CvParserService`**

Replace `src/main/java/com/vitaezy/cvparser/service/CvParserService.java` with:

```java
package com.vitaezy.cvparser.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitaezy.common.ai.client.FallbackChatClient;
import com.vitaezy.cvparser.dto.CvParsedResult;
import com.vitaezy.cvparser.exception.CvParsingException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Service responsible for parsing raw CV text into structured data using an LLM.
 * Uses a fallback chain of AI providers for resilience.
 */
@Service
@Slf4j
public class CvParserService {

    private final FallbackChatClient aiClient;
    private final ObjectMapper objectMapper;

    @Value("classpath:prompts/cv-parser-system.txt")
    private Resource systemPromptResource;

    /**
     * Creates a new CvParserService.
     *
     * @param aiClient     the fallback-enabled AI client for CV parsing
     * @param objectMapper the Jackson ObjectMapper for JSON deserialization
     */
    public CvParserService(@Qualifier("cvParserAiClient") FallbackChatClient aiClient,
                            ObjectMapper objectMapper) {
        this.aiClient = aiClient;
        this.objectMapper = objectMapper;
    }

    /**
     * Parses raw CV text into a structured result.
     *
     * @param rawText the raw text extracted from a CV
     * @return the parsed result
     * @throws CvParsingException if parsing fails after all providers are exhausted
     */
    public CvParsedResult parseRawText(String rawText) {
        if (!StringUtils.hasText(rawText)) {
            throw new IllegalArgumentException("Raw text cannot be null or empty");
        }

        String systemPromptText;
        try {
            systemPromptText = systemPromptResource.getContentAsString(StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new RuntimeException("Failed to read system prompt resource", e);
        }

        try {
            String response = aiClient.call(client ->
                    client.prompt(new Prompt(java.util.List.of(
                            new SystemMessage(systemPromptText),
                            new UserMessage("Parse the following CV text:\n\n" + rawText)
                    ))).call().content()
            );

            String jsonContent = extractJson(response);
            return objectMapper.readValue(jsonContent, CvParsedResult.class);
        } catch (Exception e) {
            throw new CvParsingException("Failed to parse CV text", rawText, e);
        }
    }

    private String extractJson(String response) {
        if (response == null || response.isBlank()) {
            throw new IllegalArgumentException("Empty response from AI model");
        }
        String cleaned = response.trim();
        int firstBrace = cleaned.indexOf('{');
        int lastBrace = cleaned.lastIndexOf('}');
        if (firstBrace != -1 && lastBrace != -1 && lastBrace > firstBrace) {
            return cleaned.substring(firstBrace, lastBrace + 1);
        }
        return cleaned;
    }
}
```

- [ ] **Step 5: Delete old config files**

```bash
rm src/main/java/com/vitaezy/cvparser/config/AiConfig.java
rm src/main/java/com/vitaezy/cvparser/config/AiProperties.java
```

- [ ] **Step 6: Run existing tests to verify nothing broke**

Run: `cd vitaezy-backend && ./gradlew test --info`
Expected: All existing tests pass. If any AI-related test references `AiProperties` or `AiConfig`, it will need to be updated (check test output for failures).

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(ai): migrate all AI services to FallbackChatClient

- ContentRewriterService: inject FallbackChatClient, remove @Retryable
- SkillSuggesterService: inject FallbackChatClient, remove @Retryable
- JdMatcherService: inject FallbackChatClient, remove @Retryable
- CvParserService: inject FallbackChatClient, remove manual retry loop
- Delete obsolete AiConfig and AiProperties from cvparser.config

BREAKING CHANGE: AiProperties and AiConfig removed from cvparser module.
Use AiFallbackProperties in common.ai.config instead."
```

---

### Task 5: Exception Handler + Health Endpoint

**Files:**
- Modify: `src/main/java/com/vitaezy/common/exception/GlobalExceptionHandler.java:240-251` — add handler before the catch-all
- Create: `src/main/java/com/vitaezy/common/ai/metrics/AiProviderHealthEndpoint.java`
- Test: `src/test/java/com/vitaezy/common/ai/metrics/AiProviderHealthEndpointTest.java`

**Interfaces:**
- Consumes:
  - `AiProviderExhaustedException.getAttemptedProviders()`, `.getProviderErrors()` from Task 1
  - `AiProviderMetrics.getSnapshot()` from Task 1
  - `AiFallbackProperties.providers()`, `.chains()`, `.fallbackOnAllErrors()` from Task 1
- Produces:
  - `@ExceptionHandler(AiProviderExhaustedException.class)` handler → HTTP 503
  - `@Endpoint(id = "ai-providers")` → GET `/actuator/ai-providers`

- [ ] **Step 1: Add `AiProviderExhaustedException` handler to `GlobalExceptionHandler`**

Add the following method before the catch-all `handleGlobalException` method (before line 241):

```java
    @ExceptionHandler(com.vitaezy.common.ai.client.AiProviderExhaustedException.class)
    public ProblemDetail handleAiProviderExhausted(com.vitaezy.common.ai.client.AiProviderExhaustedException ex) {
        log.error("All AI providers exhausted: {} — Providers tried: {}",
                ex.getMessage(), ex.getAttemptedProviders());
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Tất cả dịch vụ AI đều không khả dụng. Vui lòng thử lại sau."
        );
        problemDetail.setTitle("Dịch vụ AI không khả dụng");
        problemDetail.setType(URI.create("https://api.vitaezy.com/errors/ai-providers-exhausted"));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setProperty("attemptedProviders", ex.getAttemptedProviders());
        return problemDetail;
    }
```

- [ ] **Step 2: Create `AiProviderHealthEndpoint`**

```java
// src/main/java/com/vitaezy/common/ai/metrics/AiProviderHealthEndpoint.java
package com.vitaezy.common.ai.metrics;

import com.vitaezy.common.ai.config.AiFallbackProperties;
import org.springframework.boot.actuate.endpoint.annotation.Endpoint;
import org.springframework.boot.actuate.endpoint.annotation.ReadOperation;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Custom Actuator endpoint that exposes AI provider health and metrics.
 * Available at /actuator/ai-providers.
 */
@Component
@Endpoint(id = "ai-providers")
public class AiProviderHealthEndpoint {

    private final AiProviderMetrics metrics;
    private final AiFallbackProperties config;

    /**
     * Creates a new AiProviderHealthEndpoint.
     *
     * @param metrics the AI provider metrics tracker
     * @param config  the AI fallback configuration
     */
    public AiProviderHealthEndpoint(AiProviderMetrics metrics, AiFallbackProperties config) {
        this.metrics = metrics;
        this.config = config;
    }

    /**
     * Returns AI provider health information including per-provider stats,
     * configured chains, and global settings.
     *
     * @return a map containing provider health data
     */
    @ReadOperation
    public Map<String, Object> health() {
        Map<String, Object> result = new LinkedHashMap<>();

        Map<String, Object> providers = new LinkedHashMap<>();
        Map<String, AiProviderMetrics.ProviderStatsSnapshot> statsSnapshot = metrics.getSnapshot();

        config.providers().forEach((name, props) -> {
            Map<String, Object> providerInfo = new LinkedHashMap<>();
            providerInfo.put("enabled", props.enabled());
            providerInfo.put("model", props.model());
            providerInfo.put("baseUrl", props.baseUrl());

            AiProviderMetrics.ProviderStatsSnapshot stats = statsSnapshot.get(name);
            if (stats != null) {
                providerInfo.put("totalCalls", stats.totalCalls());
                providerInfo.put("successCount", stats.successCount());
                providerInfo.put("failureCount", stats.failureCount());
                providerInfo.put("fallbackHitCount", stats.fallbackHitCount());
                providerInfo.put("successRate", stats.successRate());
                providerInfo.put("lastSuccessAt", stats.lastSuccessAt());
                providerInfo.put("lastFailureAt", stats.lastFailureAt());
                providerInfo.put("lastErrorMessage", stats.lastErrorMessage());
            }

            providers.put(name, providerInfo);
        });

        result.put("providers", providers);
        result.put("chains", config.chains());
        result.put("fallbackOnAllErrors", config.fallbackOnAllErrors());
        return result;
    }
}
```

- [ ] **Step 3: Write `AiProviderHealthEndpointTest`**

```java
// src/test/java/com/vitaezy/common/ai/metrics/AiProviderHealthEndpointTest.java
package com.vitaezy.common.ai.metrics;

import com.vitaezy.common.ai.config.AiFallbackProperties;
import com.vitaezy.common.ai.config.AiProviderProperties;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AiProviderHealthEndpointTest {

    @Test
    @DisplayName("health() returns provider info with stats when calls have been made")
    @SuppressWarnings("unchecked")
    void healthReturnsProviderInfoWithStats() {
        AiProviderMetrics metrics = new AiProviderMetrics();
        metrics.recordSuccess("gemini");
        metrics.recordSuccess("gemini");
        metrics.recordFailure("gemini", "429 rate limit");
        metrics.recordSuccess("groq");
        metrics.recordFallbackHit("groq");

        AiFallbackProperties config = new AiFallbackProperties(
                false,
                Map.of(
                        "gemini", new AiProviderProperties(
                                "https://gemini.example.com", "key1", "gemini-2.5-flash", 0.1, 4096, true),
                        "groq", new AiProviderProperties(
                                "https://groq.example.com", "key2", "gpt-oss-20b", 0.1, 4096, true)
                ),
                Map.of("default", List.of("gemini", "groq"))
        );

        AiProviderHealthEndpoint endpoint = new AiProviderHealthEndpoint(metrics, config);
        Map<String, Object> result = endpoint.health();

        assertNotNull(result);
        assertEquals(false, result.get("fallbackOnAllErrors"));

        Map<String, Object> providers = (Map<String, Object>) result.get("providers");
        assertNotNull(providers);
        assertEquals(2, providers.size());

        Map<String, Object> geminiInfo = (Map<String, Object>) providers.get("gemini");
        assertEquals(true, geminiInfo.get("enabled"));
        assertEquals("gemini-2.5-flash", geminiInfo.get("model"));
        assertEquals(3L, geminiInfo.get("totalCalls"));
        assertEquals(2L, geminiInfo.get("successCount"));
        assertEquals(1L, geminiInfo.get("failureCount"));
        assertEquals("66.7%", geminiInfo.get("successRate"));

        Map<String, Object> groqInfo = (Map<String, Object>) providers.get("groq");
        assertEquals(1L, groqInfo.get("totalCalls"));
        assertEquals(1L, groqInfo.get("fallbackHitCount"));

        Map<String, List<String>> chains = (Map<String, List<String>>) result.get("chains");
        assertEquals(List.of("gemini", "groq"), chains.get("default"));
    }

    @Test
    @DisplayName("health() returns provider info without stats when no calls made")
    @SuppressWarnings("unchecked")
    void healthReturnsProviderInfoWithoutStats() {
        AiProviderMetrics metrics = new AiProviderMetrics();
        AiFallbackProperties config = new AiFallbackProperties(
                true,
                Map.of("gemini", new AiProviderProperties(
                        "https://example.com", "key", "model", 0.1, 4096, true)),
                Map.of("default", List.of("gemini"))
        );

        AiProviderHealthEndpoint endpoint = new AiProviderHealthEndpoint(metrics, config);
        Map<String, Object> result = endpoint.health();

        Map<String, Object> providers = (Map<String, Object>) result.get("providers");
        Map<String, Object> geminiInfo = (Map<String, Object>) providers.get("gemini");

        assertEquals(true, geminiInfo.get("enabled"));
        assertEquals("model", geminiInfo.get("model"));
        // No stats keys should be present
        assertTrue(!geminiInfo.containsKey("totalCalls"));
        assertEquals(true, result.get("fallbackOnAllErrors"));
    }
}
```

- [ ] **Step 4: Run health endpoint test**

Run: `cd vitaezy-backend && ./gradlew test --tests "com.vitaezy.common.ai.metrics.AiProviderHealthEndpointTest" --info`
Expected: All 2 tests PASS

- [ ] **Step 5: Run full test suite**

Run: `cd vitaezy-backend && ./gradlew test --info`
Expected: All tests pass, no regressions

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(ai): add exception handler and actuator health endpoint

- AiProviderExhaustedException handler returns HTTP 503
- AiProviderHealthEndpoint at /actuator/ai-providers
- Shows per-provider stats, chains, and config
- Unit tests for health endpoint"
```

---
