package com.vitaezy.cvparser.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Configuration properties for AI models.
 *
 * @param model       the AI model to use
 * @param temperature the temperature for generation
 * @param maxTokens   the maximum number of tokens to generate
 * @param maxRetries  the maximum number of retry attempts
 */
@ConfigurationProperties(prefix = "app.ai")
public record AiProperties(
        String model,
        Double temperature,
        Integer maxTokens,
        Integer maxRetries
) {
    public AiProperties {
        if (model == null) model = "gpt-4o-mini";
        if (temperature == null) temperature = 0.1;
        if (maxTokens == null) maxTokens = 4096;
        if (maxRetries == null) maxRetries = 2;
    }
}
