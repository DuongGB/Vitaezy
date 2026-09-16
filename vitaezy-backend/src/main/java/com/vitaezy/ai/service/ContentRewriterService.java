package com.vitaezy.ai.service;

import com.vitaezy.ai.dto.RewriteResult;
import com.vitaezy.ai.dto.RewriteTone;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ContentRewriterService {

    private final ChatClient chatClient;

    @Value("classpath:prompts/content-rewriter.txt")
    private Resource rewriterPrompt;

    public RewriteResult rewrite(String originalText, RewriteTone tone, String context) {
        String userMessage = String.format("Rewrite the following text in a %s tone for a CV/resume. Keep the core meaning but make it more compelling. Context: %s\n\nText: %s", 
            tone.name(), context != null ? context : "None", originalText);

        return chatClient.prompt()
                .system(rewriterPrompt)
                .user(userMessage)
                .call()
                .entity(RewriteResult.class);
    }

    public List<String> suggestBulletPoints(String jobDescription, String experienceText) {
        String userMessage = String.format("Given the following job description and raw experience, suggest 3-5 impactful bullet points.\n\nJob Description: %s\n\nExperience: %s", 
            jobDescription, experienceText);

        return chatClient.prompt()
                .system("You are an expert resume writer. Generate 3-5 bullet points based on the job description and experience. Return a list of strings in JSON.")
                .user(userMessage)
                .call()
                .entity(new ParameterizedTypeReference<List<String>>() {});
    }
}
