package com.vitaezy.export.dto;

import com.vitaezy.export.entity.Export;
import com.vitaezy.export.entity.ExportFormat;
import com.vitaezy.export.entity.ExportStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public record ExportDto(
        UUID id,
        UUID cvId,
        ExportFormat format,
        ExportStatus status,
        String fileUrl,
        Long fileSizeBytes,
        LocalDateTime createdAt,
        LocalDateTime completedAt
) {
    public static ExportDto from(Export entity) {
        return new ExportDto(
                entity.getId(),
                entity.getCv().getId(),
                entity.getFormat(),
                entity.getStatus(),
                entity.getFileUrl(),
                entity.getFileSizeBytes(),
                entity.getCreatedAt(),
                entity.getCompletedAt()
        );
    }
}
