# AI Provider Fallback Chain — Design Spec

**Date:** 2026-09-27
**Status:** Draft
**Author:** AI Assistant + Human Partner

---

## 1. Problem Statement

Vitaezy currently uses a single AI provider (Gemini via OpenAI-compatible endpoint). When that provider hits rate limits, experiences downtime, or quota exhaustion, all AI features fail completely — CV parsing, content rewriting, skill suggestion, and JD matching become unavailable.

## 2. Goal

Build a **per-request fallback chain** system that automatically tries the next AI provider when the current one fails, with per-use-case chain configuration and observability.

**Provider chain:**

| Priority | Provider | Model | Base URL |
|----------|----------|-------|----------|
| Primary | Gemini | gemini-2.5-flash | `generativelanguage.googleapis.com/v1beta/openai` |
| Fallback 1 | Groq | gpt-oss-20b | `api.groq.com/openai/v1` |
| Fallback 2 | OpenRouter | meta-llama/llama-3.1-8b-instruct:free | `openrouter.ai/api/v1` |

All three providers use **OpenAI-compatible API format**, handled by the existing `spring-ai-openai-spring-boot-starter`.

## 3. Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Fallback trigger | Per-request only | Simplest model; each request tries primary first, fallback on failure, next request starts fresh |
| Error classification | Configurable — default provider-only, flag for all errors | 429/5xx/timeout triggers fallback; 400/401/403 does not by default |
| Per-use-case chains | Yes | CvParser needs stronger models; ContentRewriter can use weaker free models |
| Retry same provider | No (1 attempt per provider) | Fallback to next provider is better than retrying same failing provider |
| Observability | Actuator endpoint + in-memory metrics | `/actuator/ai-providers` for admin dashboard |

## 4. Configuration — `application.yml`

```yaml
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

### Configuration Records

```java
// com.vitaezy.common.ai.config.AiProviderProperties
public record AiProviderProperties(
    String baseUrl,
    String apiKey,
    String model,
    Double temperature,
    Integer maxTokens,
    boolean enabled
) {
    public AiProviderProperties {
        if (temperature == null) temperature = 0.1;
        if (maxTokens == null) maxTokens = 4096;
    }
}
```

```java
// com.vitaezy.common.ai.config.AiFallbackProperties
@ConfigurationProperties(prefix = "app.ai")
public record AiFallbackProperties(
    boolean fallbackOnAllErrors,
    Map<String, AiProviderProperties> providers,
    Map<String, List<String>> chains
) {
    public AiFallbackProperties {
        if (providers == null) providers = Map.of();
        if (chains == null) chains = Map.of();
    }

    public List<String> resolveChain(String chainName) {
        return chains.getOrDefault(chainName, chains.getOrDefault("default", List.of()));
    }
}
```

## 5. Core Components

### 5.1 Package Structure

```
com.vitaezy.common.ai/
├── client/
│   ├── FallbackChatClient.java
│   ├── ChatClientFactory.java
│   ├── ProviderEntry.java
│   ├── AiErrorClassifier.java
│   └── AiProviderExhaustedException.java
├── config/
│   ├── AiFallbackProperties.java
│   ├── AiProviderProperties.java
│   └── AiClientAutoConfiguration.java
└── metrics/
    ├── AiProviderMetrics.java
    └── AiProviderHealthEndpoint.java
```

### 5.2 `ProviderEntry` — record

```java
// com.vitaezy.common.ai.client.ProviderEntry
public record ProviderEntry(String name, ChatClient chatClient) {}
```

### 5.3 `AiErrorClassifier` — error classification utility

```java
// com.vitaezy.common.ai.client.AiErrorClassifier
public final class AiErrorClassifier {

    private AiErrorClassifier() {}

    /**
     * Determines if an exception is a provider-side error that qualifies
     * for fallback (rate limit, server error, timeout, connection failure).
     *
     * Returns false for client-side errors (400, 401, 403) and response
     * parsing errors, since a different provider would likely hit the same issue.
     */
    public static boolean isProviderError(Exception e) {
        String message = extractFullMessage(e);

        // HTTP 429 — rate limit / quota exhausted
        if (containsAny(message, "429", "RESOURCE_EXHAUSTED", "quota", "rate_limit")) {
            return true;
        }

        // HTTP 5xx — server-side errors
        if (containsAny(message, "500", "502", "503", "504", "Internal Server Error",
                         "Bad Gateway", "Service Unavailable", "Gateway Timeout")) {
            return true;
        }

        // Connection / timeout errors
        if (e instanceof java.net.SocketTimeoutException
            || e instanceof java.net.ConnectException
            || containsAny(message, "timed out", "Connection refused", "Connection reset")) {
            return true;
        }

        // RestClientException wrapping I/O error
        if (e instanceof org.springframework.web.client.RestClientException
            && e.getCause() instanceof java.io.IOException) {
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
        return sb.toString();
    }

    private static boolean containsAny(String text, String... keywords) {
        if (text == null) return false;
        String lower = text.toLowerCase();
        for (String keyword : keywords) {
            if (lower.contains(keyword.toLowerCase())) return true;
        }
        return false;
    }
}
```

### 5.4 `AiProviderExhaustedException`

```java
// com.vitaezy.common.ai.client.AiProviderExhaustedException
public class AiProviderExhaustedException extends RuntimeException {

    private final List<String> attemptedProviders;
    private final Map<String, String> providerErrors;

    public AiProviderExhaustedException(String message,
                                         List<String> attemptedProviders,
                                         Map<String, String> providerErrors) {
        super(message);
        this.attemptedProviders = List.copyOf(attemptedProviders);
        this.providerErrors = Map.copyOf(providerErrors);
    }

    public List<String> getAttemptedProviders() { return attemptedProviders; }
    public Map<String, String> getProviderErrors() { return providerErrors; }
}
```

### 5.5 `FallbackChatClient` — core wrapper

```java
// com.vitaezy.common.ai.client.FallbackChatClient
@Slf4j
public class FallbackChatClient {

    private final List<ProviderEntry> providerChain;
    private final boolean fallbackOnAllErrors;
    private final AiProviderMetrics metrics;
    private final String chainName;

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
     * Executes the given action against the provider chain. Tries each provider
     * in order; on provider-level failure, falls back to the next provider.
     *
     * @param action a function that takes a ChatClient and returns a result
     * @param <T>    the return type
     * @return the result from the first successful provider
     * @throws AiProviderExhaustedException if all providers fail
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
                } else {
                    if (isLastProvider) {
                        log.error("[{}] All providers exhausted. Last provider '{}' failed: {}",
                                  chainName, entry.name(), errorMsg);
                    } else {
                        log.error("[{}] Provider '{}' failed with non-fallback error: {}",
                                  chainName, entry.name(), errorMsg);
                        throw e;
                    }
                }
            }
        }

        throw new AiProviderExhaustedException(
            String.format("[%s] All %d AI providers failed", chainName, providerChain.size()),
            attempted,
            errors
        );
    }

    public String getChainName() { return chainName; }
    public int getChainSize() { return providerChain.size(); }
}
```

### 5.6 `ChatClientFactory` — programmatic ChatClient creation

```java
// com.vitaezy.common.ai.client.ChatClientFactory
@Component
@Slf4j
public class ChatClientFactory {

    /**
     * Creates a ChatClient configured for a specific AI provider.
     * Uses Spring AI's OpenAI-compatible client with custom base URL and API key.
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
     * Creates a FallbackChatClient for the given chain name using the global config.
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

### 5.7 `AiClientAutoConfiguration` — bean registration

```java
// com.vitaezy.common.ai.config.AiClientAutoConfiguration
@Configuration
@EnableConfigurationProperties(AiFallbackProperties.class)
@Slf4j
public class AiClientAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    public AiProviderMetrics aiProviderMetrics() {
        return new AiProviderMetrics();
    }

    @Bean("cvParserAiClient")
    public FallbackChatClient cvParserAiClient(ChatClientFactory factory,
                                                AiFallbackProperties config,
                                                AiProviderMetrics metrics) {
        return factory.createFallbackClient("cv-parser", config, metrics);
    }

    @Bean("contentRewriterAiClient")
    public FallbackChatClient contentRewriterAiClient(ChatClientFactory factory,
                                                       AiFallbackProperties config,
                                                       AiProviderMetrics metrics) {
        return factory.createFallbackClient("content-rewriter", config, metrics);
    }

    @Bean("skillSuggesterAiClient")
    public FallbackChatClient skillSuggesterAiClient(ChatClientFactory factory,
                                                      AiFallbackProperties config,
                                                      AiProviderMetrics metrics) {
        return factory.createFallbackClient("skill-suggester", config, metrics);
    }

    @Bean("jdMatcherAiClient")
    public FallbackChatClient jdMatcherAiClient(ChatClientFactory factory,
                                                 AiFallbackProperties config,
                                                 AiProviderMetrics metrics) {
        return factory.createFallbackClient("jd-matcher", config, metrics);
    }

    // Maintain backward compat: a default ChatClient bean from the primary provider
    @Bean
    @Primary
    public ChatClient defaultChatClient(ChatClientFactory factory,
                                         AiFallbackProperties config) {
        List<String> defaultChain = config.resolveChain("default");
        String primaryName = defaultChain.isEmpty() ? "gemini" : defaultChain.getFirst();
        AiProviderProperties primaryProps = config.providers().get(primaryName);

        if (primaryProps == null || !primaryProps.enabled()) {
            log.warn("Primary provider '{}' not found or disabled; falling back to first available",
                     primaryName);
            return config.providers().entrySet().stream()
                .filter(e -> e.getValue().enabled() && e.getValue().apiKey() != null)
                .findFirst()
                .map(e -> factory.createForProvider(e.getKey(), e.getValue()))
                .orElseThrow(() -> new IllegalStateException("No AI providers configured"));
        }

        return factory.createForProvider(primaryName, primaryProps);
    }
}
```

## 6. Metrics & Health Endpoint

### 6.1 `AiProviderMetrics`

```java
// com.vitaezy.common.ai.metrics.AiProviderMetrics
@Component
public class AiProviderMetrics {

    private final ConcurrentHashMap<String, ProviderStats> stats = new ConcurrentHashMap<>();

    public void recordSuccess(String provider) {
        getOrCreate(provider).recordSuccess();
    }

    public void recordFailure(String provider, String errorMessage) {
        getOrCreate(provider).recordFailure(errorMessage);
    }

    public void recordFallbackHit(String provider) {
        getOrCreate(provider).recordFallbackHit();
    }

    public Map<String, ProviderStatsSnapshot> getSnapshot() {
        Map<String, ProviderStatsSnapshot> result = new LinkedHashMap<>();
        stats.forEach((name, s) -> result.put(name, s.snapshot()));
        return result;
    }

    private ProviderStats getOrCreate(String provider) {
        return stats.computeIfAbsent(provider, k -> new ProviderStats());
    }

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

### 6.2 `AiProviderHealthEndpoint`

```java
// com.vitaezy.common.ai.metrics.AiProviderHealthEndpoint
@Component
@Endpoint(id = "ai-providers")
public class AiProviderHealthEndpoint {

    private final AiProviderMetrics metrics;
    private final AiFallbackProperties config;

    // Constructor injection

    @ReadOperation
    public Map<String, Object> health() {
        Map<String, Object> result = new LinkedHashMap<>();

        Map<String, Object> providers = new LinkedHashMap<>();
        config.providers().forEach((name, props) -> {
            Map<String, Object> providerInfo = new LinkedHashMap<>();
            providerInfo.put("enabled", props.enabled());
            providerInfo.put("model", props.model());
            providerInfo.put("baseUrl", props.baseUrl());

            var statsSnapshot = metrics.getSnapshot().get(name);
            if (statsSnapshot != null) {
                providerInfo.put("totalCalls", statsSnapshot.totalCalls());
                providerInfo.put("successCount", statsSnapshot.successCount());
                providerInfo.put("failureCount", statsSnapshot.failureCount());
                providerInfo.put("fallbackHitCount", statsSnapshot.fallbackHitCount());
                providerInfo.put("successRate", statsSnapshot.successRate());
                providerInfo.put("lastSuccessAt", statsSnapshot.lastSuccessAt());
                providerInfo.put("lastFailureAt", statsSnapshot.lastFailureAt());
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

Actuator exposure config addition:
```yaml
management:
  endpoints:
    web:
      exposure:
        include: health,info,ai-providers
```

## 7. Service Migration

### Before → After Pattern

All 4 services follow the same migration pattern:

**Before (example: ContentRewriterService):**
```java
private final ChatClient chatClient;

@Retryable(retryFor = { RestClientException.class }, maxAttempts = 3, ...)
public RewriteResult rewrite(String text, RewriteTone tone, String context) {
    return chatClient.prompt()
            .system(rewriterPrompt)
            .user(userMessage)
            .call()
            .entity(RewriteResult.class);
}
```

**After:**
```java
private final FallbackChatClient aiClient;  // injected via @Qualifier("contentRewriterAiClient")

public RewriteResult rewrite(String text, RewriteTone tone, String context) {
    return aiClient.call(client ->
        client.prompt()
              .system(rewriterPrompt)
              .user(userMessage)
              .call()
              .entity(RewriteResult.class)
    );
}
```

**Changes per service:**
1. Replace `ChatClient` field → `FallbackChatClient` with `@Qualifier`
2. Wrap `chatClient.prompt()...` call inside `aiClient.call(client -> ...)`
3. Remove `@Retryable` annotation (fallback chain replaces retry)
4. Keep all prompt logic, system messages, entity mapping unchanged

### CvParserService — Special Case

`CvParserService` has a manual retry loop (`while (attempt <= maxRetries)`). This entire retry loop is replaced by `aiClient.call(...)`. The `applyBackoff` method and retry fields are removed.

### Files Removed

| File | Reason |
|------|--------|
| `com.vitaezy.cvparser.config.AiConfig` | Replaced by `AiClientAutoConfiguration` |
| `com.vitaezy.cvparser.config.AiProperties` | Replaced by `AiFallbackProperties` |

## 8. Exception Handling

`AiProviderExhaustedException` is handled by the existing `GlobalExceptionHandler`:

```java
@ExceptionHandler(AiProviderExhaustedException.class)
public ResponseEntity<ApiResponse<Void>> handleAiProviderExhausted(AiProviderExhaustedException e) {
    log.error("All AI providers exhausted: {} — Providers tried: {}",
              e.getMessage(), e.getAttemptedProviders());
    return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
            .body(ApiResponse.error("AI service temporarily unavailable. Please try again later."));
}
```

## 9. Testing Strategy

### Unit Tests

| Test Class | Scenarios |
|------------|-----------|
| `FallbackChatClientTest` | Primary success → only 1 call; Primary fail + Fallback success → 2 calls; All fail → `AiProviderExhaustedException`; Non-provider error → throw immediately (no fallback); `fallbackOnAllErrors=true` → fallback on any error |
| `AiErrorClassifierTest` | 429 → true; 500/502/503 → true; SocketTimeout → true; 400/401 → false; NullPointerException → false |
| `ChatClientFactoryTest` | Creates client with correct base URL/model; Skips disabled providers; Skips providers without API key |
| `AiProviderMetricsTest` | Counter increment correctness; Thread safety with concurrent updates; Snapshot immutability |

### Integration Tests

| Test Class | Scenarios |
|------------|-----------|
| `AiClientAutoConfigurationTest` | Beans created for each chain; `@Qualifier` injection works; Default `ChatClient` bean exists |
| `AiProviderHealthEndpointTest` | GET `/actuator/ai-providers` returns correct JSON structure |

## 10. Backward Compatibility

- `@Primary @Bean ChatClient defaultChatClient` remains for any code still injecting plain `ChatClient`
- `spring.ai.openai.*` config in `application.yml` is kept for Spring AI autoconfiguration
- Single-provider configuration (only `gemini` in chain) behaves identically to current system
- No breaking changes to REST API contracts

## 11. Environment Variables

New `.env` additions:

```env
# AI Provider API Keys
GEMINI_API_KEY=your-gemini-key
GROQ_API_KEY=your-groq-key
OPENROUTER_API_KEY=your-openrouter-key

# Optional: override base URLs
# GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
# GROQ_BASE_URL=https://api.groq.com/openai/v1
# OPENROUTER_BASE_URL=https://openrouter.ai/api/v1

# Optional: override models
# GEMINI_MODEL=gemini-2.5-flash
# GROQ_MODEL=gpt-oss-20b
# OPENROUTER_MODEL=meta-llama/llama-3.1-8b-instruct:free
```

## 12. Implementation Order

1. Create `com.vitaezy.common.ai` package — config records, error classifier, exception
2. Create `AiProviderMetrics` + unit tests
3. Create `FallbackChatClient` + `ChatClientFactory` + unit tests
4. Create `AiClientAutoConfiguration` — register beans
5. Migrate services (CvParser, ContentRewriter, SkillSuggester, JdMatcher)
6. Update `application.yml` — add providers/chains config
7. Delete old `AiConfig` + `AiProperties` from `cvparser.config`
8. Add `AiProviderExhaustedException` handler to `GlobalExceptionHandler`
9. Create `AiProviderHealthEndpoint` + integration test
10. Update actuator exposure config
11. Full test suite verification
