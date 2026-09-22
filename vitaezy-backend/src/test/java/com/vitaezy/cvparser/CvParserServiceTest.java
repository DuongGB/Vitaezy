package com.vitaezy.cvparser;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitaezy.cvparser.config.AiProperties;
import com.vitaezy.cvparser.dto.CvParsedResult;
import com.vitaezy.cvparser.exception.CvParsingException;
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

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CvParserServiceTest {

    @Mock(answer = Answers.RETURNS_DEEP_STUBS)
    private ChatClient chatClient;

    private ObjectMapper objectMapper;
    private AiProperties aiProperties;
    private CvParserService cvParserService;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        aiProperties = new AiProperties("gemini", "gemini-1.5-flash", 0.1, 4096, 2);
        cvParserService = new CvParserService(chatClient, aiProperties, objectMapper);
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
}
