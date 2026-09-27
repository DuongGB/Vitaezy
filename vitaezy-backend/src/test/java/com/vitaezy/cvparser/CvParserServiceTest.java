package com.vitaezy.cvparser;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitaezy.common.ai.client.FallbackChatClient;
import com.vitaezy.common.ai.client.ProviderEntry;
import com.vitaezy.common.ai.metrics.AiProviderMetrics;
import com.vitaezy.cvparser.dto.CvParsedResult;
import com.vitaezy.cvparser.service.CvParserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Answers;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CvParserServiceTest {

    @Mock(answer = Answers.RETURNS_DEEP_STUBS)
    private ChatClient chatClient;

    @Mock(answer = Answers.RETURNS_DEEP_STUBS)
    private ChatClient fallbackChatClient;

    private ObjectMapper objectMapper;
    private CvParserService cvParserService;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        FallbackChatClient aiClient = new FallbackChatClient(
                "cv-parser",
                List.of(
                        new ProviderEntry("primary", chatClient),
                        new ProviderEntry("fallback", fallbackChatClient)
                ),
                false,
                new AiProviderMetrics()
        );
        cvParserService = new CvParserService(aiClient, objectMapper);
        ReflectionTestUtils.setField(
                cvParserService,
                "systemPromptResource",
                new ByteArrayResource("You are an expert CV parser.".getBytes(StandardCharsets.UTF_8))
        );
    }

    @Test
    @DisplayName("parseRawText - Successfully parses JSON from Gemini response")
    void parseRawText_Success() {
        String jsonResponse = """
            {
              "fullName": "Nguyen Van A",
              "email": "vana@example.com",
              "phone": "0912345678",
              "summary": "Senior Software Engineer with 5 years experience.",
              "skills": ["Java", "Spring Boot", "React"],
              "experiences": [],
              "educations": [],
              "certifications": [],
              "projects": []
            }
            """;

        when(chatClient.prompt(any(Prompt.class)).call().content()).thenReturn(jsonResponse);

        CvParsedResult result = cvParserService.parseRawText("Nguyen Van A, Software Engineer");

        assertThat(result).isNotNull();
        assertThat(result.fullName()).isEqualTo("Nguyen Van A");
        assertThat(result.email()).isEqualTo("vana@example.com");
        assertThat(result.skills()).containsExactly("Java", "Spring Boot", "React");
    }

    @Test
    @DisplayName("parseRawText - Handles Gemini markdown code block formatting")
    void parseRawText_WithMarkdownCodeBlock() {
        String wrappedResponse = """
            ```json
            {
              "fullName": "Tran Thi B",
              "email": "thib@example.com",
              "phone": null,
              "summary": "Frontend Specialist",
              "skills": ["TypeScript", "Next.js"],
              "experiences": [],
              "educations": [],
              "certifications": [],
              "projects": []
            }
            ```
            """;

        when(chatClient.prompt(any(Prompt.class)).call().content()).thenReturn(wrappedResponse);

        CvParsedResult result = cvParserService.parseRawText("Tran Thi B, Frontend Specialist");

        assertThat(result).isNotNull();
        assertThat(result.fullName()).isEqualTo("Tran Thi B");
        assertThat(result.skills()).contains("TypeScript", "Next.js");
    }

    @Test
    @DisplayName("parseRawText - Throws CvParsingException on invalid input or failure")
    void parseRawText_ThrowsExceptionOnEmpty() {
        assertThatThrownBy(() -> cvParserService.parseRawText(""))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    @DisplayName("parseRawText - Falls back on 429 quota exception and succeeds on next provider")
    void parseRawText_RetriesOnRateLimitExceptionAndEventuallySucceeds() {
        String jsonResponse = """
            {
              "fullName": "Le Van C",
              "email": "vanc@example.com",
              "phone": "0987654321",
              "summary": "DevOps Engineer",
              "skills": ["Docker", "Kubernetes"],
              "experiences": [],
              "educations": [],
              "certifications": [],
              "projects": []
            }
            """;

        when(chatClient.prompt(any(Prompt.class)).call().content())
                .thenThrow(new RuntimeException("429 RESOURCE_EXHAUSTED - Quota exceeded"));
        when(fallbackChatClient.prompt(any(Prompt.class)).call().content())
                .thenReturn(jsonResponse);

        CvParsedResult result = cvParserService.parseRawText("Le Van C, DevOps Engineer");

        assertThat(result).isNotNull();
        assertThat(result.fullName()).isEqualTo("Le Van C");
        assertThat(result.skills()).contains("Docker", "Kubernetes");
    }

    @Test
    @DisplayName("parseRawText - Successfully ignores unknown properties returned by LLM")
    void parseRawText_WithExtraUnknownFieldsFromLlm() {
        String jsonResponseWithExtraFields = """
            {
              "fullName": "Pham Van D",
              "email": "vand@example.com",
              "phone": "0123456789",
              "summary": "AI Engineer",
              "address": "123 Main Street, Hanoi",
              "hobbies": ["Photography", "Running"],
              "skills": ["Python", "PyTorch"],
              "experiences": [
                {
                  "company": "AI Lab",
                  "position": "Research Intern",
                  "startDate": "2023-01",
                  "endDate": "2023-12",
                  "description": "Built LLM agents",
                  "highlights": ["Published paper"],
                  "location": "Hanoi",
                  "supervisor": "Dr. Smith"
                }
              ],
              "educations": [],
              "certifications": [],
              "projects": []
            }
            """;

        when(chatClient.prompt(any(Prompt.class)).call().content()).thenReturn(jsonResponseWithExtraFields);

        CvParsedResult result = cvParserService.parseRawText("Pham Van D, AI Engineer at AI Lab");

        assertThat(result).isNotNull();
        assertThat(result.fullName()).isEqualTo("Pham Van D");
        assertThat(result.experiences()).hasSize(1);
        assertThat(result.experiences().get(0).company()).isEqualTo("AI Lab");
    }
}
