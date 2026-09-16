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
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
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
            String jsonContent = objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(jsonResume);

            // In a real app, save to S3/Cloud Storage. Here we'll simulate it by returning a mock URL or local path.
            // Creating a temp file for demo purposes.
            Path tempFile = Files.createTempFile("export-" + export.getId(), ".json");
            Files.writeString(tempFile, jsonContent);

            export.setFileUrl(tempFile.toUri().toString());
            export.setFileSizeBytes(Files.size(tempFile));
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

            // Placeholder for HTML generation logic
            String htmlContent = "<html><body><h1>CV Export: " + export.getCv().getTitle() + "</h1></body></html>";
            
            Path tempFile = Files.createTempFile("export-" + export.getId(), ".html");
            Files.writeString(tempFile, htmlContent);

            export.setFileUrl(tempFile.toUri().toString());
            export.setFileSizeBytes(Files.size(tempFile));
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
        // Placeholder for PDF export
        export.setStatus(ExportStatus.COMPLETED);
        export.setFileUrl("mock-pdf-url.pdf");
        export.setCompletedAt(LocalDateTime.now());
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
