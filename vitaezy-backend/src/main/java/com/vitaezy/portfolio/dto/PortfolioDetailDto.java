package com.vitaezy.portfolio.dto;

import com.vitaezy.cvbuilder.dto.CvDto;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

public record PortfolioDetailDto(
        UUID id,
        UUID cvId,
        String cvTitle,
        UUID templateId,
        String templateName,
        String slug,
        Map<String, Object> themeConfig,
        boolean isPublic,
        int viewCount,
        String userName,
        String userAvatar,
        CvDto cv,
        TemplateDto template,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
