package com.vitaezy.storage.controller;

import com.vitaezy.common.dto.ApiResponse;
import com.vitaezy.storage.dto.PresignedUrlResponse;
import com.vitaezy.storage.dto.UploadResult;
import com.vitaezy.storage.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Duration;
import java.util.UUID;

/**
 * REST API for file storage operations and presigned URL generation.
 */
@RestController
@RequestMapping("/api/v1/storage")
@RequiredArgsConstructor
public class StorageController {

    private final StorageService storageService;

    /**
     * Uploads a file directly through the backend server.
     */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<UploadResult>> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "uploads") String folder
    ) throws IOException {
        String cleanFolder = folder.replaceAll("[^a-zA-Z0-9_-]", "");
        String originalFilename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "file";
        String cleanFilename = originalFilename.replaceAll("[^a-zA-Z0-9._-]", "_");
        String objectKey = String.format("%s/%s_%s", cleanFolder, UUID.randomUUID(), cleanFilename);

        UploadResult result = storageService.upload(
                objectKey,
                file.getInputStream(),
                file.getSize(),
                file.getContentType() != null ? file.getContentType() : MediaType.APPLICATION_OCTET_STREAM_VALUE
        );

        return ResponseEntity.ok(ApiResponse.success(result));
    }

    /**
     * Generates a temporary Presigned URL for client-side direct upload.
     */
    @PostMapping("/presigned-upload")
    public ResponseEntity<ApiResponse<PresignedUrlResponse>> generatePresignedUpload(
            @RequestParam("filename") String filename,
            @RequestParam("contentType") String contentType,
            @RequestParam(value = "folder", defaultValue = "uploads") String folder,
            @RequestParam(value = "durationMinutes", defaultValue = "15") int durationMinutes
    ) {
        String cleanFolder = folder.replaceAll("[^a-zA-Z0-9_-]", "");
        String cleanFilename = filename.replaceAll("[^a-zA-Z0-9._-]", "_");
        String objectKey = String.format("%s/%s_%s", cleanFolder, UUID.randomUUID(), cleanFilename);

        PresignedUrlResponse response = storageService.generatePresignedUploadUrl(
                objectKey,
                Duration.ofMinutes(durationMinutes),
                contentType
        );

        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
