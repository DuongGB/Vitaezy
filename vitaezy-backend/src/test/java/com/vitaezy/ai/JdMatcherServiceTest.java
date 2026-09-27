package com.vitaezy.ai;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitaezy.ai.dto.JdMatchResult;
import com.vitaezy.ai.service.JdMatcherService;
import com.vitaezy.cvbuilder.dto.CvDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Answers;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

import com.vitaezy.common.ai.client.FallbackChatClient;
import com.vitaezy.common.ai.client.ProviderEntry;
import com.vitaezy.common.ai.metrics.AiProviderMetrics;

@ExtendWith(MockitoExtension.class)
class JdMatcherServiceTest {

    @Mock(answer = Answers.RETURNS_DEEP_STUBS)
    private ChatClient chatClient;

    private ObjectMapper objectMapper;
    private JdMatcherService jdMatcherService;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        FallbackChatClient aiClient = new FallbackChatClient(
                "jd-matcher",
                List.of(new ProviderEntry("test", chatClient)),
                false,
                new AiProviderMetrics()
        );
        jdMatcherService = new JdMatcherService(aiClient, objectMapper);
        ReflectionTestUtils.setField(
                jdMatcherService,
                "jdMatcherPrompt",
                new ByteArrayResource("You are an expert ATS recruiter.".getBytes(StandardCharsets.UTF_8))
        );
    }

    @Test
    @DisplayName("matchRawCvToJob - Successfully evaluates raw CV text against JD")
    void matchRawCvToJob_Success() {
        JdMatchResult mockResult = new JdMatchResult(
                88,
                List.of("Java", "Spring Boot", "Docker"),
                List.of("Kubernetes", "AWS"),
                List.of("Highlight cloud infrastructure experience in your CV summary"),
                "Strong technical fit for backend engineer role."
        );

        when(chatClient.prompt()
                .system(any(org.springframework.core.io.Resource.class))
                .user(anyString())
                .call()
                .entity(JdMatchResult.class))
                .thenReturn(mockResult);

        JdMatchResult result = jdMatcherService.matchRawCvToJob(
                "Java, Spring Boot developer with 4 years building APIs",
                "Looking for Java, Spring Boot, Docker, Kubernetes developer"
        );

        assertThat(result).isNotNull();
        assertThat(result.overallScore()).isEqualTo(88);
        assertThat(result.matchedSkills()).contains("Java", "Spring Boot");
        assertThat(result.missingSkills()).contains("Kubernetes");
        assertThat(result.summary()).contains("Strong technical fit");
    }

    @Test
    @DisplayName("matchCvToJob - Serializes CvDto sections and performs JD matching")
    void matchCvToJob_Success() {
        JdMatchResult mockResult = new JdMatchResult(
                92,
                List.of("TypeScript", "React"),
                List.of(),
                List.of("CV is well aligned with this frontend position"),
                "Excellent fit."
        );

        when(chatClient.prompt()
                .system(any(org.springframework.core.io.Resource.class))
                .user(anyString())
                .call()
                .entity(JdMatchResult.class))
                .thenReturn(mockResult);

        com.vitaezy.cvbuilder.dto.SectionDto section = new com.vitaezy.cvbuilder.dto.SectionDto(
                UUID.randomUUID(),
                com.vitaezy.importproviders.model.SectionType.SKILL,
                "Skills",
                Map.of("items", List.of("TypeScript", "React")),
                0,
                true
        );

        CvDto cv = new CvDto(
                UUID.randomUUID(),
                "Frontend CV",
                "Frontend Developer",
                com.vitaezy.cvbuilder.entity.CvStatus.DRAFT,
                List.of(section),
                java.time.LocalDateTime.now(),
                java.time.LocalDateTime.now()
        );

        JdMatchResult result = jdMatcherService.matchCvToJob(cv, "Looking for senior React and TypeScript developer");

        assertThat(result).isNotNull();
        assertThat(result.overallScore()).isEqualTo(92);
        assertThat(result.matchedSkills()).contains("React");
    }
}
