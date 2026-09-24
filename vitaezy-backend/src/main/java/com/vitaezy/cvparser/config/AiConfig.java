package com.vitaezy.cvparser.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.openai.OpenAiChatOptions;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.retry.annotation.EnableRetry;

/**
 * AI Configuration setup for Gemini/Spring AI.
 */
@Configuration
@EnableRetry
@org.springframework.boot.context.properties.EnableConfigurationProperties(AiProperties.class)
public class AiConfig {

    /**
     * Configures the ChatClient with default system message and options.
     *
     * @param builder      the ChatClient.Builder
     * @param aiProperties the AiProperties
     * @return the configured ChatClient
     */
    @Bean
    public ChatClient chatClient(ChatClient.Builder builder, AiProperties aiProperties) {
        return builder
                .defaultOptions(
                        OpenAiChatOptions.builder()
                                .withModel(aiProperties.model())
                                .withTemperature(aiProperties.temperature().floatValue())
                                .withMaxTokens(aiProperties.maxTokens())
                                .build()
                )
                .build();
    }
}
