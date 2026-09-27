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

    @Test
    @DisplayName("createForProvider caches and returns same ChatClient instance for same provider")
    void cachesChatClientPerProvider() {
        AiProviderProperties props = new AiProviderProperties(
                "https://example.com", "key", "model", 0.1, 4096, true);

        var client1 = factory.createForProvider("gemini", props);
        var client2 = factory.createForProvider("gemini", props);

        org.junit.jupiter.api.Assertions.assertSame(client1, client2);
    }
}
