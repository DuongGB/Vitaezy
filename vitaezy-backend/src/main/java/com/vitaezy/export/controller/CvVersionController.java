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

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cvs/{cvId}/versions")
@RequiredArgsConstructor
public class CvVersionController {

    private final CvVersionService cvVersionService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CvVersionDto>>> getVersions(
            @PathVariable UUID cvId) {
        // Mock userId for now - in reality from SecurityContext
        UUID mockUserId = UUID.fromString("00000000-0000-0000-0000-000000000000"); 
        return ResponseEntity.ok(ApiResponse.success(cvVersionService.getVersions(cvId, mockUserId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CvVersionDto>> createVersion(
            @PathVariable UUID cvId,
            @Valid @RequestBody CreateVersionRequest request) {
        UUID mockUserId = UUID.fromString("00000000-0000-0000-0000-000000000000"); 
        return ResponseEntity.ok(ApiResponse.success(cvVersionService.createVersion(cvId, mockUserId, request.label())));
    }

    @GetMapping("/{versionNumber}")
    public ResponseEntity<ApiResponse<CvVersionDetailDto>> getVersionDetail(
            @PathVariable UUID cvId,
            @PathVariable int versionNumber) {
        UUID mockUserId = UUID.fromString("00000000-0000-0000-0000-000000000000"); 
        return ResponseEntity.ok(ApiResponse.success(cvVersionService.getVersion(cvId, versionNumber, mockUserId)));
    }

    @PostMapping("/{versionNumber}/restore")
    public ResponseEntity<ApiResponse<Void>> restoreVersion(
            @PathVariable UUID cvId,
            @PathVariable int versionNumber) {
        UUID mockUserId = UUID.fromString("00000000-0000-0000-0000-000000000000"); 
        cvVersionService.restoreVersion(cvId, versionNumber, mockUserId);
        return ResponseEntity.ok(ApiResponse.success("Version restored successfully", null));
    }
}
