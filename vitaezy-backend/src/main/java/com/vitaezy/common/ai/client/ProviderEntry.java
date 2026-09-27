package com.vitaezy.common.ai.client;

import org.springframework.ai.chat.client.ChatClient;

/**
 * Associates a provider name with its configured ChatClient instance.
 *
 * @param name       the provider identifier (e.g., "gemini", "groq", "openrouter")
 * @param chatClient the ChatClient configured for this provider
 */
public record ProviderEntry(String name, ChatClient chatClient) {}
