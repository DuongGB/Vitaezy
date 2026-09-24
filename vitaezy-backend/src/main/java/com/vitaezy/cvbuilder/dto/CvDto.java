package com.vitaezy.cvbuilder.dto;

import com.vitaezy.cvbuilder.entity.Cv;
import com.vitaezy.cvbuilder.entity.CvStatus;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

public record CvDto(
        UUID id,
        String title,
        String targetPosition,
        CvStatus status,
        Map<String, Object> personalInfo,
        List<SectionDto> sections,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public CvDto(UUID id, String title, String targetPosition, CvStatus status, List<SectionDto> sections, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this(id, title, targetPosition, status, new HashMap<>(), sections, createdAt, updatedAt);
    }

    public static CvDto from(Cv cv) {
        return new CvDto(
                cv.getId(),
                cv.getTitle(),
                cv.getTargetPosition(),
                cv.getStatus(),
                cv.getPersonalInfo() != null ? cv.getPersonalInfo() : new HashMap<>(),
                cv.getSections().stream().map(SectionDto::from).collect(Collectors.toList()),
                cv.getCreatedAt(),
                cv.getUpdatedAt()
        );
    }
}
