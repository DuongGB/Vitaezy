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
                
                // Extract JSON if it contains markdown code blocks
                if (response != null) {
                    if (response.contains("```json")) {
                        response = response.substring(response.indexOf("```json") + 7, response.lastIndexOf("```"));
                    } else if (response.contains("```")) {
                        response = response.substring(response.indexOf("```") + 3, response.lastIndexOf("```"));
                    }
                }
                
                return objectMapper.readValue(response, CvParsedResult.class);
            } catch (Exception e) {
                log.warn("Attempt {} to parse CV text failed: {}", attempt, e.getMessage());
                lastException = e;
            }
        }

        throw new CvParsingException("Failed to parse CV text after " + attempt + " attempts", rawText, lastException);
    }
}
