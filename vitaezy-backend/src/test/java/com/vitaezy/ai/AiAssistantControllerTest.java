package com.vitaezy.ai;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitaezy.ai.controller.AiAssistantController;
import com.vitaezy.ai.dto.*;
import com.vitaezy.ai.service.ContentRewriterService;
import com.vitaezy.ai.service.JdMatcherService;
import com.vitaezy.ai.service.SkillSuggesterService;
import com.vitaezy.cvbuilder.service.CvService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class AiAssistantControllerTest {

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @Mock
    private ContentRewriterService contentRewriterService;

    @Mock
    private JdMatcherService jdMatcherService;

    @Mock
    private SkillSuggesterService skillSuggesterService;

    @Mock
    private CvService cvService;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper();
        AiAssistantController controller = new AiAssistantController(
                contentRewriterService,
                jdMatcherService,
                skillSuggesterService,
                cvService
        );
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
    }

    @Test
    @DisplayName("POST /api/v1/ai/rewrite - Successfully rewrites text")
    void rewrite_Success() throws Exception {
        RewriteRequest request = new RewriteRequest(
                "Làm việc với khách hàng và phát triển phần mềm",
                "IMPACTFUL",
                "Backend Engineer"
        );

        RewriteResult mockResult = new RewriteResult(
                "Trực tiếp bàn giao 5 dự án phần mềm cốt lõi cho khách hàng.",
                "IMPACTFUL",
                12
        );

        when(contentRewriterService.rewrite(any(), eq(RewriteTone.IMPACTFUL), any()))
                .thenReturn(mockResult);

        mockMvc.perform(post("/api/v1/ai/rewrite")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.rewrittenText").value("Trực tiếp bàn giao 5 dự án phần mềm cốt lõi cho khách hàng."))
                .andExpect(jsonPath("$.data.tone").value("IMPACTFUL"));
    }

    @Test
    @DisplayName("POST /api/v1/ai/bullet-points - Returns suggested bullet points")
    void suggestBulletPoints_Success() throws Exception {
        BulletPointRequest request = new BulletPointRequest(
                "Senior Java Engineer",
                "Worked on payment microservices"
        );

        when(contentRewriterService.suggestBulletPoints(any(), any()))
                .thenReturn(List.of("Bullet point 1", "Bullet point 2"));

        mockMvc.perform(post("/api/v1/ai/bullet-points")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0]").value("Bullet point 1"));
    }

    @Test
    @DisplayName("POST /api/v1/ai/jd-match-raw - Successfully matches raw CV with JD")
    void matchRawJd_Success() throws Exception {
        RawJdMatchRequest request = new RawJdMatchRequest(
                "Java, Spring Boot, React experience",
                "We need a fullstack engineer with Java and React"
        );

        JdMatchResult mockResult = new JdMatchResult(
                85,
                List.of("Java", "React"),
                List.of("Docker"),
                List.of("Add containerization details"),
                "Good candidate fit"
        );

        when(jdMatcherService.matchRawCvToJob(any(), any())).thenReturn(mockResult);

        mockMvc.perform(post("/api/v1/ai/jd-match-raw")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.overallScore").value(85))
                .andExpect(jsonPath("$.data.matchedSkills[0]").value("Java"));
    }

    @Test
    @DisplayName("POST /api/v1/ai/suggest-skills - Returns suggested skills")
    void suggestSkills_Success() throws Exception {
        SkillSuggestRequest request = new SkillSuggestRequest(
                "Fullstack Developer",
                List.of("JavaScript", "Node.js")
        );

        SkillSuggestions mockSuggestions = new SkillSuggestions(
                List.of("TypeScript", "GraphQL"),
                List.of("Agile Collaboration"),
                List.of("AI Prompt Engineering")
        );

        when(skillSuggesterService.suggestSkills(any(), any())).thenReturn(mockSuggestions);

        mockMvc.perform(post("/api/v1/ai/suggest-skills")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.technicalSkills[0]").value("TypeScript"));
    }
}
