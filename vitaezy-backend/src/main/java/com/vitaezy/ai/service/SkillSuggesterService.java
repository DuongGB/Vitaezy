package com.vitaezy.ai.service;

import com.vitaezy.ai.dto.SkillSuggestions;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SkillSuggesterService {

    private final ChatClient chatClient;

    @Value("classpath:prompts/skill-suggester.txt")
    private Resource skillSuggesterPrompt;

    public SkillSuggestions suggestSkills(String currentRole, List<String> existingSkills) {
        String existingSkillsStr = existingSkills != null ? String.join(", ", existingSkills) : "None";
        String userMessage = String.format("Current Role: %s\nExisting Skills: %s\n\nSuggest new skills based on these details.", 
            currentRole, existingSkillsStr);

        return chatClient.prompt()
                .system(skillSuggesterPrompt)
                .user(userMessage)
                .call()
                .entity(SkillSuggestions.class);
    }
}
