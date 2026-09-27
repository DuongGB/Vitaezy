package com.vitaezy.ai;

import com.vitaezy.ai.dto.RewriteResult;
import com.vitaezy.ai.dto.RewriteTone;
import com.vitaezy.ai.service.ContentRewriterService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Answers;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

import com.vitaezy.common.ai.client.FallbackChatClient;
import com.vitaezy.common.ai.client.ProviderEntry;
import com.vitaezy.common.ai.metrics.AiProviderMetrics;

@ExtendWith(MockitoExtension.class)
class ContentRewriterServiceTest {

    @Mock(answer = Answers.RETURNS_DEEP_STUBS)
    private ChatClient chatClient;

    private ContentRewriterService contentRewriterService;

    @BeforeEach
    void setUp() {
        FallbackChatClient aiClient = new FallbackChatClient(
                "content-rewriter",
                List.of(new ProviderEntry("test", chatClient)),
                false,
                new AiProviderMetrics()
        );
        contentRewriterService = new ContentRewriterService(aiClient);
        ReflectionTestUtils.setField(
                contentRewriterService,
                "rewriterPrompt",
                new ByteArrayResource("You are an expert CV consultant.".getBytes(StandardCharsets.UTF_8))
        );
    }

    @Test
    @DisplayName("rewrite - Successfully rewrites text using Gemini AI")
    void rewrite_Success() {
        RewriteResult mockResult = new RewriteResult(
                "Spearheaded software modularization improving response time by 40%.",
                "IMPACTFUL",
                10
        );

        when(chatClient.prompt()
                .system(any(org.springframework.core.io.Resource.class))
                .user(anyString())
                .call()
                .entity(RewriteResult.class))
                .thenReturn(mockResult);

        RewriteResult result = contentRewriterService.rewrite(
                "Fixed bugs and built software features.",
                RewriteTone.IMPACTFUL,
                "Backend Engineer"
        );

        assertThat(result).isNotNull();
        assertThat(result.rewrittenText()).contains("Spearheaded");
        assertThat(result.tone()).isEqualTo("IMPACTFUL");
        assertThat(result.wordCount()).isEqualTo(10);
    }

    @Test
    @DisplayName("suggestBulletPoints - Successfully suggests bullet points from JD")
    void suggestBulletPoints_Success() {
        List<String> mockBullets = List.of(
                "Architected high-throughput microservices handling 10k RPS.",
                "Engineered automated CI/CD pipeline reducing deployment cycle by 65%."
        );

        when(chatClient.prompt()
                .system(anyString())
                .user(anyString())
                .call()
                .entity(any(ParameterizedTypeReference.class)))
                .thenReturn(mockBullets);

        List<String> bullets = contentRewriterService.suggestBulletPoints(
                "Senior Java Engineer with AWS and Microservices experience",
                "Worked on Java services"
        );

        assertThat(bullets).hasSize(2);
        assertThat(bullets.get(0)).contains("Architected");
    }
}
