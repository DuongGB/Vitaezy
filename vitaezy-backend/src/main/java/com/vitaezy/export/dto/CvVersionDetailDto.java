package com.vitaezy.export.dto;

import com.vitaezy.export.entity.CvVersion;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

public record CvVersionDetailDto(
        UUID id,
        UUID cvId,
        int versionNumber,
        String label,
        Map<String, Object> snapshot,
        LocalDateTime createdAt
) {
    public static CvVersionDetailDto from(CvVersion entity) {
        return new CvVersionDetailDto(
                entity.getId(),
                entity.getCv().getId(),
                entity.getVersionNumber(),
                entity.getLabel(),
                entity.getSnapshot(),
                entity.getCreatedAt()
        );
    }
}
