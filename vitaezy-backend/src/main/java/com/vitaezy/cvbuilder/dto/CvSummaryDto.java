package com.vitaezy.cvbuilder.dto;

import com.vitaezy.cvbuilder.entity.Cv;
import com.vitaezy.cvbuilder.entity.CvStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public record CvSummaryDto(
        UUID id,
        String title,
        String targetPosition,
        CvStatus status,
        int sectionCount,
        LocalDateTime updatedAt
) {
    public CvSummaryDto(UUID id, String title, String targetPosition, CvStatus status, Long sectionCount, LocalDateTime updatedAt) {
        this(id, title, targetPosition, status, sectionCount != null ? sectionCount.intValue() : 0, updatedAt);
    }

    public static CvSummaryDto from(Cv cv) {
        return new CvSummaryDto(
                cv.getId(),
                cv.getTitle(),
                cv.getTargetPosition(),
                cv.getStatus(),
                cv.getSections() != null ? cv.getSections().size() : 0,
                cv.getUpdatedAt()
        );
    }
}
