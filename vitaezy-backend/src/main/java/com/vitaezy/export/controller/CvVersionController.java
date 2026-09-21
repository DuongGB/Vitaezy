package com.vitaezy.export.controller;

import com.vitaezy.common.dto.ApiResponse;
import com.vitaezy.export.dto.CreateVersionRequest;
import com.vitaezy.export.dto.CvVersionDetailDto;
import com.vitaezy.export.dto.CvVersionDto;
import com.vitaezy.export.service.CvVersionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.vitaezy.auth.config.UserPrincipal;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cvs/{cvId}/versions")
@RequiredArgsConstructor
public class CvVersionController {

    private final CvVersionService cvVersionService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CvVersionDto>>> getVersions(
            @PathVariable UUID cvId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(ApiResponse.success(cvVersionService.getVersions(cvId, userPrincipal.getId())));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CvVersionDto>> createVersion(
            @PathVariable UUID cvId,
            @Valid @RequestBody CreateVersionRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(ApiResponse.success(cvVersionService.createVersion(cvId, userPrincipal.getId(), request.label())));
    }

    @GetMapping("/{versionNumber}")
    public ResponseEntity<ApiResponse<CvVersionDetailDto>> getVersionDetail(
            @PathVariable UUID cvId,
            @PathVariable int versionNumber,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(ApiResponse.success(cvVersionService.getVersion(cvId, versionNumber, userPrincipal.getId())));
    }

    @PostMapping("/{versionNumber}/restore")
    public ResponseEntity<ApiResponse<Void>> restoreVersion(
            @PathVariable UUID cvId,
            @PathVariable int versionNumber,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        cvVersionService.restoreVersion(cvId, versionNumber, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Version restored successfully", null));
    }
}
