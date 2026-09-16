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

@Service
@RequiredArgsConstructor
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

        String userMessage = String.format("Analyze this CV against the Job Description.\n\nJob Description:\n%s\n\nCV Sections:\n%s", 
            jobDescription, cvJson);

        return chatClient.prompt()
                .system(jdMatcherPrompt)
                .user(userMessage)
                .call()
                .entity(JdMatchResult.class);
    }
}
