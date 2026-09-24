package com.vitaezy.cvparser.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitaezy.cvparser.config.AiProperties;
import com.vitaezy.cvparser.dto.CvParsedResult;
import com.vitaezy.cvparser.exception.CvParsingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Service responsible for parsing raw CV text into structured data using an LLM.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class CvParserService {

    private final ChatClient chatClient;
    private final AiProperties aiProperties;
    private final ObjectMapper objectMapper;

    @Value("classpath:prompts/cv-parser-system.txt")
    private Resource systemPromptResource;

    /**
     * Parses raw CV text into a structured result.
     *
     * @param rawText the raw text extracted from a CV
     * @return the parsed result
     * @throws CvParsingException if parsing fails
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

        int maxRetries = aiProperties.maxRetries();
        int attempt = 0;
        Exception lastException = null;

        while (attempt <= maxRetries) {
            try {
                attempt++;
                String response = chatClient.prompt(new Prompt(java.util.List.of(
                        new SystemMessage(systemPromptText),
                        new UserMessage("Parse the following CV text:\n\n" + rawText)
                ))).call().content();
                
                String jsonContent = extractJson(response);
                return objectMapper.readValue(jsonContent, CvParsedResult.class);
            } catch (Exception e) {
                log.warn("Attempt {} to parse CV text failed: {}", attempt, e.getMessage());
                lastException = e;
                if (attempt <= maxRetries) {
                    applyBackoff(attempt, e);
                }
            }
        }

        throw new CvParsingException("Failed to parse CV text after " + attempt + " attempts", rawText, lastException);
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

    private void applyBackoff(int attempt, Exception e) {
        Long configuredDelay = aiProperties.retryInitialDelayMs();
        long baseDelay = configuredDelay != null ? configuredDelay : 1500L;
        if (baseDelay <= 0) {
            return;
        }

        long delayMillis = (long) Math.min(6000L, baseDelay * Math.pow(2, attempt - 1));
        String msg = e.getMessage() != null ? e.getMessage() : "";
        if (msg.contains("429") || msg.contains("RESOURCE_EXHAUSTED") || msg.contains("quota")) {
            delayMillis = Math.max(delayMillis, 2500L);
        }

        log.info("AI call failed. Backing off for {} ms before retry attempt {}...", delayMillis, attempt + 1);
        try {
            Thread.sleep(delayMillis);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Thread interrupted while waiting to retry AI CV parsing", ie);
        }
    }
}
