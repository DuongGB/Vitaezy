package com.vitaezy.export.controller;

import com.vitaezy.common.dto.ApiResponse;
import com.vitaezy.export.dto.CreateExportRequest;
import com.vitaezy.export.dto.ExportDto;
import com.vitaezy.export.entity.ExportFormat;
import com.vitaezy.export.service.ExportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.vitaezy.auth.config.UserPrincipal;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/exports")
@RequiredArgsConstructor
public class ExportController {

    private final ExportService exportService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ExportDto>>> getUserExports(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(ApiResponse.success(exportService.getUserExports(userPrincipal.getId())));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ExportDto>> requestExport(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody CreateExportRequest request) {
        ExportDto export = exportService.requestExport(userPrincipal.getId(), request);

        // Process immediately for MVP, typically this goes to a message queue
        if (request.format() == ExportFormat.JSON) {
            export = exportService.processJsonExport(export.id());
        } else if (request.format() == ExportFormat.HTML) {
            export = exportService.processHtmlExport(export.id());
        } else if (request.format() == ExportFormat.PDF) {
            export = exportService.processPdfExport(export.id());
        }

        return ResponseEntity.ok(ApiResponse.success(export));
    }

    @GetMapping("/{exportId}")
    public ResponseEntity<ApiResponse<ExportDto>> getExport(
            @PathVariable UUID exportId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(ApiResponse.success(exportService.getExport(exportId, userPrincipal.getId())));
    }

    @GetMapping("/{exportId}/download")
    public ResponseEntity<Void> downloadExport(
            @PathVariable UUID exportId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        ExportDto export = exportService.getExport(exportId, userPrincipal.getId());
        if (export.fileUrl() == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(export.fileUrl()))
                .build();
    }
}
