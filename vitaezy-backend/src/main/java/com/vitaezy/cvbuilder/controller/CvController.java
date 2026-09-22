package com.vitaezy.cvbuilder.controller;

import com.vitaezy.common.dto.ApiResponse;
import com.vitaezy.cvbuilder.dto.CreateCvRequest;
import com.vitaezy.cvbuilder.dto.CvDto;
import com.vitaezy.cvbuilder.dto.CvSummaryDto;
import com.vitaezy.cvbuilder.dto.UpdateCvRequest;
import com.vitaezy.cvbuilder.service.CvService;
import com.vitaezy.importproviders.model.SectionDraft;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import com.vitaezy.auth.config.UserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cvs")
@RequiredArgsConstructor
public class CvController {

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

    /**
     * Get all CVs of the current user
     */
    @GetMapping
    public ApiResponse<List<CvSummaryDto>> getUserCvs() {
        UUID userId = getCurrentUserId();
        return ApiResponse.success("Fetched CVs successfully", cvService.getUserCvs(userId));
    }

    /**
     * Get CV by id
     */
    @GetMapping("/{cvId}")
    public ApiResponse<CvDto> getCvById(@PathVariable UUID cvId) {
        UUID userId = getCurrentUserId();
        return ApiResponse.success("Fetched CV successfully", cvService.getCvById(cvId, userId));
    }

    /**
     * Create new CV
     */
    @PostMapping
    public ApiResponse<CvDto> createCv(@Valid @RequestBody CreateCvRequest request) {
        UUID userId = getCurrentUserId();
        return ApiResponse.success("Created CV successfully", cvService.createCv(userId, request));
    }

    /**
     * Update CV metadata
     */
    @PutMapping("/{cvId}")
    public ApiResponse<CvDto> updateCv(@PathVariable UUID cvId, @Valid @RequestBody UpdateCvRequest request) {
        UUID userId = getCurrentUserId();
        return ApiResponse.success("Updated CV successfully", cvService.updateCv(cvId, userId, request));
    }

    /**
     * Delete CV
     */
    @DeleteMapping("/{cvId}")
    public ApiResponse<Void> deleteCv(@PathVariable UUID cvId) {
        UUID userId = getCurrentUserId();
        cvService.deleteCv(cvId, userId);
        return ApiResponse.success("Deleted CV successfully", null);
    }

    /**
     * Clone CV
     */
    @PostMapping("/{cvId}/clone")
    public ApiResponse<CvDto> cloneCv(@PathVariable UUID cvId, @RequestParam(required = false) String newTitle) {
        UUID userId = getCurrentUserId();
        return ApiResponse.success("Cloned CV successfully", cvService.cloneCv(cvId, userId, newTitle));
    }

    /**
     * Import sections from SectionDrafts
     */
    @PostMapping("/{cvId}/import")
    public ApiResponse<CvDto> importSections(@PathVariable UUID cvId, @RequestBody List<SectionDraft> drafts) {
        UUID userId = getCurrentUserId();
        return ApiResponse.success("Imported sections successfully", cvService.importSections(cvId, userId, drafts));
    }
}
