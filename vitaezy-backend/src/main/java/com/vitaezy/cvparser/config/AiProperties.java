package com.vitaezy.cvparser.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Configuration properties for AI models.
 *
 * @param provider    the AI provider name (e.g. gemini, openai)
 * @param model       the AI model to use
 * @param temperature the temperature for generation
 * @param maxTokens   the maximum number of tokens to generate
 * @param maxRetries           the maximum number of retry attempts
 * @param retryInitialDelayMs  the initial delay in milliseconds before retrying
 */
@ConfigurationProperties(prefix = "app.ai")
public record AiProperties(
        String provider,
        String model,
        Double temperature,
        Integer maxTokens,
        Integer maxRetries,
        Long retryInitialDelayMs
) {
    public AiProperties {
        if (provider == null) provider = "gemini";
        if (model == null) model = "gemini-2.0-flash";
        if (temperature == null) temperature = 0.1;
        if (maxTokens == null) maxTokens = 4096;
        if (maxRetries == null) maxRetries = 2;
        if (retryInitialDelayMs == null) retryInitialDelayMs = 1500L;
    }
}
