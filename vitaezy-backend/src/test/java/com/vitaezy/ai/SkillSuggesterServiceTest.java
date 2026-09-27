package com.vitaezy.ai;

import com.vitaezy.ai.dto.SkillSuggestions;
import com.vitaezy.ai.service.SkillSuggesterService;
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
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

import com.vitaezy.common.ai.client.FallbackChatClient;
import com.vitaezy.common.ai.client.ProviderEntry;
import com.vitaezy.common.ai.metrics.AiProviderMetrics;

@ExtendWith(MockitoExtension.class)
class SkillSuggesterServiceTest {

    @Mock(answer = Answers.RETURNS_DEEP_STUBS)
    private ChatClient chatClient;

    private SkillSuggesterService skillSuggesterService;

    @BeforeEach
    void setUp() {
        FallbackChatClient aiClient = new FallbackChatClient(
                "skill-suggester",
                List.of(new ProviderEntry("test", chatClient)),
                false,
                new AiProviderMetrics()
        );
        skillSuggesterService = new SkillSuggesterService(aiClient);
        ReflectionTestUtils.setField(
                skillSuggesterService,
                "skillSuggesterPrompt",
                new ByteArrayResource("You are an expert career advisor.".getBytes(StandardCharsets.UTF_8))
        );
    }

    @Test
    @DisplayName("suggestSkills - Returns categorized skill suggestions based on role")
    void suggestSkills_Success() {
        SkillSuggestions mockSuggestions = new SkillSuggestions(
                List.of("Spring Cloud", "Kafka", "PostgreSQL Optimization"),
                List.of("Cross-functional Communication", "Technical Mentorship"),
                List.of("Spring AI", "Generative AI Agent Architecture")
        );

        when(chatClient.prompt()
                .system(any(org.springframework.core.io.Resource.class))
                .user(anyString())
                .call()
                .entity(SkillSuggestions.class))
                .thenReturn(mockSuggestions);

        SkillSuggestions result = skillSuggesterService.suggestSkills(
                "Senior Backend Engineer",
                List.of("Java", "Spring Boot", "Docker")
        );

        assertThat(result).isNotNull();
        assertThat(result.technicalSkills()).contains("Spring Cloud", "Kafka");
        assertThat(result.softSkills()).contains("Technical Mentorship");
        assertThat(result.trendingSkills()).contains("Spring AI");
    }
}
