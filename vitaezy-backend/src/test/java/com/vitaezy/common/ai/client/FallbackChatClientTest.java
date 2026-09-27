package com.vitaezy.common.ai.client;

import com.vitaezy.common.ai.metrics.AiProviderMetrics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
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
        assertNull(fallbackStats);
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
        assertNull(fallbackStats);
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
    @DisplayName("Single provider fails with non-provider error — throws original exception")
    void singleProviderFailsWithNonProviderError() {
        ChatClient only = mock(ChatClient.class);

        FallbackChatClient client = new FallbackChatClient(
                "single",
                List.of(new ProviderEntry("only", only)),
                false,
                metrics
        );

        assertThrows(IllegalArgumentException.class, () ->
                client.call(c -> { throw new IllegalArgumentException("invalid argument"); })
        );
    }

    @Test
    @DisplayName("Single provider fails with provider error — throws AiProviderExhaustedException")
    void singleProviderFailsWithProviderError() {
        ChatClient only = mock(ChatClient.class);

        FallbackChatClient client = new FallbackChatClient(
                "single",
                List.of(new ProviderEntry("only", only)),
                false,
                metrics
        );

        assertThrows(AiProviderExhaustedException.class, () ->
                client.call(c -> { throw new RuntimeException("503 Service Unavailable"); })
        );
    }

    @Test
    @DisplayName("Last provider fails with non-provider error after fallback — throws original exception")
    void lastProviderFailsWithNonProviderError() {
        ChatClient p1 = mock(ChatClient.class);
        ChatClient p2 = mock(ChatClient.class);

        FallbackChatClient client = new FallbackChatClient(
                "chain",
                List.of(new ProviderEntry("p1", p1), new ProviderEntry("p2", p2)),
                false,
                metrics
        );

        NullPointerException ex = assertThrows(NullPointerException.class, () ->
                client.call(c -> {
                    if (c == p1) throw new RuntimeException("429 Too Many Requests");
                    throw new NullPointerException("NPE on last provider");
                })
        );
        assertEquals("NPE on last provider", ex.getMessage());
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
