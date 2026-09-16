package com.vitaezy.export.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vitaezy.common.exception.ResourceNotFoundException;
import com.vitaezy.cvbuilder.entity.Cv;
import com.vitaezy.cvbuilder.repository.CvRepository;
import com.vitaezy.export.dto.CreateExportRequest;
import com.vitaezy.export.dto.ExportDto;
import com.vitaezy.export.dto.JsonResumeDto;
import com.vitaezy.export.entity.Export;
import com.vitaezy.export.entity.ExportFormat;
import com.vitaezy.export.entity.ExportStatus;
import com.vitaezy.export.repository.ExportRepository;
import com.vitaezy.auth.entity.User;
import com.vitaezy.auth.repository.UserRepository;
import com.vitaezy.storage.dto.PresignedUrlResponse;
import com.vitaezy.storage.dto.UploadResult;
import com.vitaezy.storage.service.StorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExportService {

    private final ExportRepository exportRepository;
    private final CvRepository cvRepository;
    private final UserRepository userRepository;
    private final JsonResumeMapper jsonResumeMapper;
    private final ObjectMapper objectMapper;
    private final StorageService storageService;

    @Transactional
    public ExportDto requestExport(UUID userId, CreateExportRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        Cv cv = cvRepository.findByIdAndUserId(request.cvId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("CV", "id", request.cvId()));

        Export export = Export.builder()
                .cv(cv)
                .user(user)
                .format(request.format())
                .status(ExportStatus.PENDING)
                .build();

        return ExportDto.from(exportRepository.save(export));
    }

    @Transactional
    public ExportDto processJsonExport(UUID exportId) {
        Export export = exportRepository.findById(exportId)
                .orElseThrow(() -> new ResourceNotFoundException("Export", "id", exportId));

        try {
            export.setStatus(ExportStatus.PROCESSING);
            exportRepository.save(export);

            JsonResumeDto jsonResume = jsonResumeMapper.mapToJsonResume(export.getCv(), export.getUser());
            byte[] jsonBytes = objectMapper.writerWithDefaultPrettyPrinter()
                    .writeValueAsString(jsonResume)
                    .getBytes(StandardCharsets.UTF_8);

            String objectKey = String.format("exports/%s/%s_%s.json",
                    export.getUser().getId(),
                    export.getId(),
                    System.currentTimeMillis());

            UploadResult uploadResult = storageService.upload(objectKey, jsonBytes, "application/json");
            PresignedUrlResponse presigned = storageService.generatePresignedDownloadUrl(objectKey, Duration.ofHours(2));

            export.setFileUrl(presigned.url());
            export.setFileSizeBytes(uploadResult.sizeBytes());
            export.setStatus(ExportStatus.COMPLETED);
            export.setCompletedAt(LocalDateTime.now());

        } catch (Exception e) {
            log.error("Failed to process JSON export {}", exportId, e);
            export.setStatus(ExportStatus.FAILED);
            export.setErrorMessage(e.getMessage());
            export.setCompletedAt(LocalDateTime.now());
        }

        return ExportDto.from(exportRepository.save(export));
    }

    @Transactional
    public ExportDto processHtmlExport(UUID exportId) {
        Export export = exportRepository.findById(exportId)
                .orElseThrow(() -> new ResourceNotFoundException("Export", "id", exportId));

        try {
            export.setStatus(ExportStatus.PROCESSING);
            exportRepository.save(export);

            String htmlContent = "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>CV Export: "
                    + export.getCv().getTitle() + "</title></head><body><h1>CV Export: "
                    + export.getCv().getTitle() + "</h1><p>Exported from Vitaezy</p></body></html>";

            byte[] htmlBytes = htmlContent.getBytes(StandardCharsets.UTF_8);

            String objectKey = String.format("exports/%s/%s_%s.html",
                    export.getUser().getId(),
                    export.getId(),
                    System.currentTimeMillis());

            UploadResult uploadResult = storageService.upload(objectKey, htmlBytes, "text/html; charset=UTF-8");
            PresignedUrlResponse presigned = storageService.generatePresignedDownloadUrl(objectKey, Duration.ofHours(2));

            export.setFileUrl(presigned.url());
            export.setFileSizeBytes(uploadResult.sizeBytes());
            export.setStatus(ExportStatus.COMPLETED);
            export.setCompletedAt(LocalDateTime.now());

        } catch (Exception e) {
            log.error("Failed to process HTML export {}", exportId, e);
            export.setStatus(ExportStatus.FAILED);
            export.setErrorMessage(e.getMessage());
            export.setCompletedAt(LocalDateTime.now());
        }

        return ExportDto.from(exportRepository.save(export));
    }

    @Transactional
    public ExportDto processPdfExport(UUID exportId) {
        Export export = exportRepository.findById(exportId)
                .orElseThrow(() -> new ResourceNotFoundException("Export", "id", exportId));

        try {
            export.setStatus(ExportStatus.PROCESSING);
            exportRepository.save(export);

            // Minimal valid PDF binary placeholder until Playwright worker renders full layout
            byte[] pdfBytes = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R>>endobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000052 00000 n \n0000000101 00000 n \ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n178\n%%EOF".getBytes(StandardCharsets.US_ASCII);

            String objectKey = String.format("exports/%s/%s_%s.pdf",
                    export.getUser().getId(),
                    export.getId(),
                    System.currentTimeMillis());

            UploadResult uploadResult = storageService.upload(objectKey, pdfBytes, "application/pdf");
            PresignedUrlResponse presigned = storageService.generatePresignedDownloadUrl(objectKey, Duration.ofHours(2));

            export.setFileUrl(presigned.url());
            export.setFileSizeBytes(uploadResult.sizeBytes());
            export.setStatus(ExportStatus.COMPLETED);
            export.setCompletedAt(LocalDateTime.now());

        } catch (Exception e) {
            log.error("Failed to process PDF export {}", exportId, e);
            export.setStatus(ExportStatus.FAILED);
            export.setErrorMessage(e.getMessage());
            export.setCompletedAt(LocalDateTime.now());
        }

        return ExportDto.from(exportRepository.save(export));
    }

    @Transactional(readOnly = true)
    public List<ExportDto> getUserExports(UUID userId) {
        return exportRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(ExportDto::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ExportDto getExport(UUID exportId, UUID userId) {
        Export export = exportRepository.findById(exportId)
                .orElseThrow(() -> new ResourceNotFoundException("Export", "id", exportId));
        if (!export.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Export", "id", exportId);
        }
        return ExportDto.from(export);
    }
}
