package com.vitaezy.ai.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitaezy.ai.dto.JdMatchResult;
import com.vitaezy.common.ai.client.FallbackChatClient;
import com.vitaezy.cvbuilder.dto.CvDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

/**
 * Service that matches CV content against job descriptions using AI.
 * Uses a fallback chain of AI providers for resilience.
 */
@Service
@Slf4j
public class JdMatcherService {

    private final FallbackChatClient aiClient;
    private final ObjectMapper objectMapper;

    @Value("classpath:prompts/jd-matcher.txt")
    private Resource jdMatcherPrompt;

    /**
     * Creates a new JdMatcherService.
     *
     * @param aiClient     the fallback-enabled AI client for JD matching
     * @param objectMapper the Jackson ObjectMapper for JSON serialization
     */
    public JdMatcherService(@Qualifier("jdMatcherAiClient") FallbackChatClient aiClient,
                             ObjectMapper objectMapper) {
        this.aiClient = aiClient;
        this.objectMapper = objectMapper;
    }

    /**
     * Matches a structured CV DTO against a job description.
     *
     * @param cv             the CV data
     * @param jobDescription the job description text
     * @return the match result with score and analysis
     */
    public JdMatchResult matchCvToJob(CvDto cv, String jobDescription) {
        String cvJson;
        try {
            cvJson = objectMapper.writeValueAsString(cv.sections());
        } catch (JsonProcessingException e) {
            cvJson = cv.toString();
        }
        return matchRawCvToJob(cvJson, jobDescription);
    }

    /**
     * Matches raw CV content text against a job description.
     *
     * @param cvContent      the raw CV content
     * @param jobDescription the job description text
     * @return the match result with score and analysis
     */
    public JdMatchResult matchRawCvToJob(String cvContent, String jobDescription) {
        String userMessage = String.format(
                "Analyze this CV against the Job Description.\n\nJob Description:\n%s\n\nCV Details:\n%s",
                jobDescription, cvContent);

        return aiClient.call(client ->
                client.prompt()
                        .system(jdMatcherPrompt)
                        .user(userMessage)
                        .call()
                        .entity(JdMatchResult.class)
        );
    }
}
