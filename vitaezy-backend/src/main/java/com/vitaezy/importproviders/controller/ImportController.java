package com.vitaezy.importproviders.controller;

import com.vitaezy.auth.entity.DataSourceType;
import com.vitaezy.common.dto.ApiResponse;
import com.vitaezy.importproviders.model.SectionDraft;
import com.vitaezy.importproviders.service.ImportProviderRegistry;
import com.vitaezy.importproviders.service.ImportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import com.vitaezy.auth.config.UserPrincipal;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import java.util.stream.Collectors;

/**
 * REST controller for import operations.
 */
@RestController
@RequestMapping("/api/v1/import")
@RequiredArgsConstructor
public class ImportController {

    private final ImportService importService;
    private final ImportProviderRegistry providerRegistry;

    /**
     * Endpoint for importing from a file upload.
     *
     * @param userPrincipal The authenticated user principal.
     * @param file The uploaded file.
     * @return ApiResponse with list of SectionDrafts.
     */
    @PostMapping("/file")
    public ResponseEntity<ApiResponse<List<SectionDraft>>> importFromFile(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam("file") MultipartFile file) {
        List<SectionDraft> drafts = importService.importFromFile(userPrincipal.getId(), file);
        return ResponseEntity.ok(ApiResponse.success(drafts));
    }

    /**
     * Endpoint for importing from GitHub.
     *
     * @param userPrincipal The authenticated user principal.
     * @param requestBody Map containing accessToken.
     * @return ApiResponse with list of SectionDrafts.
     */
    @PostMapping("/github")
    public ResponseEntity<ApiResponse<List<SectionDraft>>> importFromGitHub(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody Map<String, String> requestBody) {
        String accessToken = requestBody.get("accessToken");
        if (accessToken == null || accessToken.isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("GitHub accessToken is required"));
        }
        List<SectionDraft> drafts = importService.importFromGitHub(userPrincipal.getId(), accessToken);
        return ResponseEntity.ok(ApiResponse.success(drafts));
    }

    /**
     * Generic endpoint for importing by source type.
     *
     * @param sourceType The data source type.
     * @param userPrincipal The authenticated user principal.
     * @param params Source-specific parameters.
     * @return ApiResponse with list of SectionDrafts.
     */
    @PostMapping("/{sourceType}")
    public ResponseEntity<ApiResponse<List<SectionDraft>>> importBySource(
            @PathVariable DataSourceType sourceType,
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody Map<String, String> params) {
        List<SectionDraft> drafts = importService.importFromSource(userPrincipal.getId(), sourceType, params);
        return ResponseEntity.ok(ApiResponse.success(drafts));
    }

    /**
     * Endpoint to list available import providers.
     *
     * @return ApiResponse with list of supported source types.
     */
    @GetMapping("/providers")
    public ResponseEntity<ApiResponse<List<String>>> getProviders() {
        List<String> supportedTypes = providerRegistry.getAllProviders().stream()
                .filter(p -> {
                    for (DataSourceType type : DataSourceType.values()) {
                        if (p.supports(type)) return true;
                    }
                    return false;
                })
                .flatMap(p -> java.util.Arrays.stream(DataSourceType.values()).filter(p::supports))
                .map(Enum::name)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(supportedTypes));
    }
}
