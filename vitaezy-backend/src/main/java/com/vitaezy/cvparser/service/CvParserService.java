package com.vitaezy.cvparser.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitaezy.common.ai.client.FallbackChatClient;
import com.vitaezy.cvparser.dto.CvParsedResult;
import com.vitaezy.cvparser.exception.CvParsingException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Service responsible for parsing raw CV text into structured data using an LLM.
 * Uses a fallback chain of AI providers for resilience.
 */
@Service
@Slf4j
public class CvParserService {

    private final FallbackChatClient aiClient;
    private final ObjectMapper objectMapper;

    @Value("classpath:prompts/cv-parser-system.txt")
    private Resource systemPromptResource;

    /**
     * Creates a new CvParserService.
     *
     * @param aiClient     the fallback-enabled AI client for CV parsing
     * @param objectMapper the Jackson ObjectMapper for JSON deserialization
     */
    public CvParserService(@Qualifier("cvParserAiClient") FallbackChatClient aiClient,
                            ObjectMapper objectMapper) {
        this.aiClient = aiClient;
        this.objectMapper = objectMapper;
    }

    /**
     * Parses raw CV text into a structured result.
     *
     * @param rawText the raw text extracted from a CV
     * @return the parsed result
     * @throws CvParsingException if parsing fails after all providers are exhausted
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

        try {
            String response = aiClient.call(client ->
                    client.prompt(new Prompt(java.util.List.of(
                            new SystemMessage(systemPromptText),
                            new UserMessage("Parse the following CV text:\n\n" + rawText)
                    ))).call().content()
            );

            String jsonContent = extractJson(response);
            return objectMapper.readValue(jsonContent, CvParsedResult.class);
        } catch (Exception e) {
            throw new CvParsingException("Failed to parse CV text", rawText, e);
        }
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
}
