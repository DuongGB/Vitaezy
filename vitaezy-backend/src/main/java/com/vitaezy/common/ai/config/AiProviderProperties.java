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
