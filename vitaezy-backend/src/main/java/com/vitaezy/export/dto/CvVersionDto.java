package com.vitaezy.export.dto;

import com.vitaezy.export.entity.CvVersion;

import java.time.LocalDateTime;
import java.util.UUID;

public record CvVersionDto(
        UUID id,
        UUID cvId,
        int versionNumber,
        String label,
        LocalDateTime createdAt
) {
    public static CvVersionDto from(CvVersion entity) {
        return new CvVersionDto(
                entity.getId(),
                entity.getCv().getId(),
                entity.getVersionNumber(),
                entity.getLabel(),
                entity.getCreatedAt()
        );
    }
}
