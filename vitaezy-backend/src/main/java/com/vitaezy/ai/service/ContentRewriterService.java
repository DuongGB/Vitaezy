package com.vitaezy.ai.service;

import com.vitaezy.ai.dto.RewriteResult;
import com.vitaezy.ai.dto.RewriteTone;
import com.vitaezy.common.ai.client.FallbackChatClient;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Service that rewrites CV content and suggests bullet points using AI.
 * Uses a fallback chain of AI providers for resilience.
 */
@Service
@Slf4j
public class ContentRewriterService {

    private final FallbackChatClient aiClient;

    @Value("classpath:prompts/content-rewriter.txt")
    private Resource rewriterPrompt;

    /**
     * Creates a new ContentRewriterService.
     *
     * @param aiClient the fallback-enabled AI client for content rewriting
     */
    public ContentRewriterService(@Qualifier("contentRewriterAiClient") FallbackChatClient aiClient) {
        this.aiClient = aiClient;
    }

    /**
     * Rewrites text in the specified tone for CV/resume use.
     *
     * @param originalText the original text to rewrite
     * @param tone         the desired tone
     * @param context      optional context about where the text appears
     * @return the rewritten text result
     */
    public RewriteResult rewrite(String originalText, RewriteTone tone, String context) {
        String userMessage = String.format(
                "Rewrite the following text in a %s tone for a CV/resume. "
                + "Keep the core meaning but make it more compelling. Context: %s\n\nText: %s",
                tone.name(), context != null ? context : "None", originalText);

        return aiClient.call(client ->
                client.prompt()
                        .system(rewriterPrompt)
                        .user(userMessage)
                        .call()
                        .entity(RewriteResult.class)
        );
    }

    /**
     * Suggests bullet points based on a job description and experience text.
     *
     * @param jobDescription the target job description
     * @param experienceText the raw experience text
     * @return a list of suggested bullet points
     */
    public List<String> suggestBulletPoints(String jobDescription, String experienceText) {
        String userMessage = String.format(
                "Given the following job description and raw experience, "
                + "suggest 3-5 impactful bullet points.\n\nJob Description: %s\n\nExperience: %s",
                jobDescription, experienceText);

        return aiClient.call(client ->
                client.prompt()
                        .system("You are an expert resume writer. Generate 3-5 bullet points "
                                + "based on the job description and experience. Return a list of strings in JSON.")
                        .user(userMessage)
                        .call()
                        .entity(new ParameterizedTypeReference<List<String>>() {})
        );
    }
}
