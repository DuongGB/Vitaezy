package com.vitaezy.ai.service;

import com.vitaezy.ai.dto.SkillSuggestions;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.web.client.RestClientException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SkillSuggesterService {

    private final ChatClient chatClient;

    @Value("classpath:prompts/skill-suggester.txt")
    private Resource skillSuggesterPrompt;

    @Retryable(
            retryFor = { RestClientException.class },
            maxAttempts = 3,
            backoff = @Backoff(delay = 1000, multiplier = 2.0)
    )
    public SkillSuggestions suggestSkills(String currentRole, List<String> existingSkills) {
        String existingSkillsStr = existingSkills != null ? String.join(", ", existingSkills) : "None";
        String userMessage = String.format("Current Role: %s\nExisting Skills: %s\n\nSuggest new skills based on these details.", 
            currentRole, existingSkillsStr);

        try {
            return chatClient.prompt()
                    .system(skillSuggesterPrompt)
                    .user(userMessage)
                    .call()
                    .entity(SkillSuggestions.class);
        } catch (Exception e) {
            log.error("Failed to suggest skills via Gemini AI: {}", e.getMessage());
            throw e;
        }
    }
}
