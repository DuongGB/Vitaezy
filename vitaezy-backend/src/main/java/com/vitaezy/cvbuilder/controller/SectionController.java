package com.vitaezy.cvbuilder.controller;

import com.vitaezy.common.dto.ApiResponse;
import com.vitaezy.cvbuilder.dto.CreateSectionRequest;
import com.vitaezy.cvbuilder.dto.ReorderRequest;
import com.vitaezy.cvbuilder.dto.SectionDto;
import com.vitaezy.cvbuilder.dto.UpdateSectionRequest;
import com.vitaezy.cvbuilder.service.SectionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import com.vitaezy.auth.config.UserPrincipal;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cvs/{cvId}/sections")
@RequiredArgsConstructor
public class SectionController {

    private final SectionService sectionService;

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

    @GetMapping
    public ApiResponse<List<SectionDto>> listSections(@PathVariable UUID cvId) {
        UUID userId = getCurrentUserId();
        return ApiResponse.success("Fetched sections successfully", sectionService.listSections(cvId, userId));
    }

    /**
     * Get section
     */
    @GetMapping("/{sectionId}")
    public ApiResponse<SectionDto> getSection(@PathVariable UUID cvId, @PathVariable UUID sectionId) {
        UUID userId = getCurrentUserId();
        return ApiResponse.success("Fetched section successfully", sectionService.getSection(cvId, sectionId, userId));
    }

    /**
     * Add section
     */
    @PostMapping
    public ApiResponse<SectionDto> addSection(@PathVariable UUID cvId, @Valid @RequestBody CreateSectionRequest request) {
        UUID userId = getCurrentUserId();
        return ApiResponse.success("Added section successfully", sectionService.addSection(cvId, userId, request));
    }

    /**
     * Update section
     */
    @PutMapping("/{sectionId}")
    public ApiResponse<SectionDto> updateSection(@PathVariable UUID cvId, @PathVariable UUID sectionId, @RequestBody UpdateSectionRequest request) {
        UUID userId = getCurrentUserId();
        return ApiResponse.success("Updated section successfully", sectionService.updateSection(cvId, sectionId, userId, request));
    }

    /**
     * Delete section
     */
    @DeleteMapping("/{sectionId}")
    public ApiResponse<Void> deleteSection(@PathVariable UUID cvId, @PathVariable UUID sectionId) {
        UUID userId = getCurrentUserId();
        sectionService.deleteSection(cvId, sectionId, userId);
        return ApiResponse.success("Deleted section successfully", null);
    }

    /**
     * Reorder sections
     */
    @PatchMapping("/reorder")
    public ApiResponse<List<SectionDto>> reorderSections(@PathVariable UUID cvId, @Valid @RequestBody ReorderRequest request) {
        UUID userId = getCurrentUserId();
        return ApiResponse.success("Reordered sections successfully", sectionService.reorderSections(cvId, userId, request));
    }
}
