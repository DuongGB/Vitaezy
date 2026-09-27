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
