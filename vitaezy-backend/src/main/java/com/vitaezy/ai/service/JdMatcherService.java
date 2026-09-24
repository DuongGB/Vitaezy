package com.vitaezy.ai.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitaezy.ai.dto.JdMatchResult;
import com.vitaezy.cvbuilder.dto.CvDto;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.web.client.RestClientException;

@Service
@RequiredArgsConstructor
@Slf4j
public class JdMatcherService {

    private final ChatClient chatClient;
    private final ObjectMapper objectMapper;

    @Value("classpath:prompts/jd-matcher.txt")
    private Resource jdMatcherPrompt;

    public JdMatchResult matchCvToJob(CvDto cv, String jobDescription) {
        String cvJson;
        try {
            cvJson = objectMapper.writeValueAsString(cv.sections());
        } catch (JsonProcessingException e) {
            cvJson = cv.toString();
        }

        return matchRawCvToJob(cvJson, jobDescription);
    }

    @Retryable(
            retryFor = { RestClientException.class },
            maxAttempts = 3,
            backoff = @Backoff(delay = 1000, multiplier = 2.0)
    )
    public JdMatchResult matchRawCvToJob(String cvContent, String jobDescription) {
        String userMessage = String.format(
                "Analyze this CV against the Job Description.\n\nJob Description:\n%s\n\nCV Details:\n%s",
                jobDescription,
                cvContent
        );

        try {
            return chatClient.prompt()
                    .system(jdMatcherPrompt)
                    .user(userMessage)
                    .call()
                    .entity(JdMatchResult.class);
        } catch (Exception e) {
            log.error("Failed to match CV with JD via Gemini AI: {}", e.getMessage());
            throw e;
        }
    }
}
