package com.vitaezy.portfolio.dto;

import com.vitaezy.portfolio.entity.Portfolio;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

public record PortfolioDto(
        UUID id,
        UUID cvId,
        String cvTitle,
        UUID templateId,
        String templateName,
        String slug,
        Map<String, Object> themeConfig,
        boolean isPublic,
        int viewCount,
        LocalDateTime createdAt
) {
    public static PortfolioDto from(Portfolio portfolio) {
        if (portfolio == null) return null;
        return new PortfolioDto(
                portfolio.getId(),
                portfolio.getCv() != null ? portfolio.getCv().getId() : null,
                portfolio.getCv() != null ? portfolio.getCv().getTitle() : null,
                portfolio.getTemplate() != null ? portfolio.getTemplate().getId() : null,
                portfolio.getTemplate() != null ? portfolio.getTemplate().getName() : null,
                portfolio.getSlug(),
                portfolio.getThemeConfig(),
                portfolio.isPublic(),
                portfolio.getViewCount(),
                portfolio.getCreatedAt()
        );
    }
}
