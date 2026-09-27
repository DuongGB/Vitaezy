package com.vitaezy.ai.service;

import com.vitaezy.ai.dto.SkillSuggestions;
import com.vitaezy.common.ai.client.FallbackChatClient;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Service that suggests relevant skills based on user's role and existing skills.
 * Uses a fallback chain of AI providers for resilience.
 */
@Service
@Slf4j
public class SkillSuggesterService {

    private final FallbackChatClient aiClient;

    @Value("classpath:prompts/skill-suggester.txt")
    private Resource skillSuggesterPrompt;

    /**
     * Creates a new SkillSuggesterService.
     *
     * @param aiClient the fallback-enabled AI client for skill suggestion
     */
    public SkillSuggesterService(@Qualifier("skillSuggesterAiClient") FallbackChatClient aiClient) {
        this.aiClient = aiClient;
    }

    /**
     * Suggests new skills based on the user's current role and existing skill set.
     *
     * @param currentRole    the user's current job role
     * @param existingSkills list of skills the user already has
     * @return skill suggestions from the AI
     */
    public SkillSuggestions suggestSkills(String currentRole, List<String> existingSkills) {
        String existingSkillsStr = existingSkills != null ? String.join(", ", existingSkills) : "None";
        String userMessage = String.format(
                "Current Role: %s\nExisting Skills: %s\n\nSuggest new skills based on these details.",
                currentRole, existingSkillsStr);

        return aiClient.call(client ->
                client.prompt()
                        .system(skillSuggesterPrompt)
                        .user(userMessage)
                        .call()
                        .entity(SkillSuggestions.class)
        );
    }
}
