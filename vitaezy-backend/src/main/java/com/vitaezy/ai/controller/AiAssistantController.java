package com.vitaezy.ai.controller;

import com.vitaezy.ai.dto.BulletPointRequest;
import com.vitaezy.ai.dto.JdMatchRequest;
import com.vitaezy.ai.dto.JdMatchResult;
import com.vitaezy.ai.dto.RawJdMatchRequest;
import com.vitaezy.ai.dto.RewriteRequest;
import com.vitaezy.ai.dto.RewriteResult;
import com.vitaezy.ai.dto.RewriteTone;
import com.vitaezy.ai.dto.SkillSuggestRequest;
import com.vitaezy.ai.dto.SkillSuggestions;
import com.vitaezy.ai.service.ContentRewriterService;
import com.vitaezy.ai.service.JdMatcherService;
import com.vitaezy.ai.service.SkillSuggesterService;
import com.vitaezy.common.dto.ApiResponse;
import com.vitaezy.cvbuilder.dto.CvDto;
import com.vitaezy.cvbuilder.service.CvService;
import com.vitaezy.auth.config.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
public class AiAssistantController {

    private final ContentRewriterService contentRewriterService;
    private final JdMatcherService jdMatcherService;
    private final SkillSuggesterService skillSuggesterService;
    private final CvService cvService;

    private UUID getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof UserPrincipal userPrincipal) {
            return userPrincipal.getId();
        }
        if (authentication != null) {
            try {
                return UUID.fromString(authentication.getName());
            } catch (IllegalArgumentException ignored) {
            }
        }
        throw new IllegalStateException("User not authenticated or invalid user principal");
    }

    @PostMapping("/rewrite")
    public ApiResponse<RewriteResult> rewrite(@Valid @RequestBody RewriteRequest request) {
        RewriteTone tone = RewriteTone.valueOf(request.tone().toUpperCase());
        RewriteResult result = contentRewriterService.rewrite(request.text(), tone, request.context());
        return ApiResponse.success("Text rewritten successfully", result);
    }

    @PostMapping("/bullet-points")
    public ApiResponse<List<String>> suggestBulletPoints(@Valid @RequestBody BulletPointRequest request) {
        List<String> bulletPoints = contentRewriterService.suggestBulletPoints(request.jobDescription(), request.experienceText());
        return ApiResponse.success("Bullet points generated successfully", bulletPoints);
    }

    @PostMapping("/jd-match")
    public ApiResponse<JdMatchResult> matchJd(@Valid @RequestBody JdMatchRequest request) {
        UUID userId = getCurrentUserId();
        CvDto cvDto = cvService.getCvById(request.cvId(), userId);
        JdMatchResult result = jdMatcherService.matchCvToJob(cvDto, request.jobDescription());
        return ApiResponse.success("CV matched to Job Description successfully", result);
    }

    @PostMapping("/jd-match-raw")
    public ApiResponse<JdMatchResult> matchRawJd(@Valid @RequestBody RawJdMatchRequest request) {
        JdMatchResult result = jdMatcherService.matchRawCvToJob(request.cvContent(), request.jobDescription());
        return ApiResponse.success("Raw CV content matched to Job Description successfully", result);
    }

    @PostMapping("/suggest-skills")
    public ApiResponse<SkillSuggestions> suggestSkills(@Valid @RequestBody SkillSuggestRequest request) {
        SkillSuggestions result = skillSuggesterService.suggestSkills(request.currentRole(), request.existingSkills());
        return ApiResponse.success("Skills suggested successfully", result);
    }
}
