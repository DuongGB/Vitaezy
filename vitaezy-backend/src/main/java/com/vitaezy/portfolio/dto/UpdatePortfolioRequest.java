package com.vitaezy.portfolio.dto;

import java.util.Map;
import java.util.UUID;

public record UpdatePortfolioRequest(
        UUID templateId,
        String slug,
        Map<String, Object> themeConfig,
        Boolean isPublic
) {
}
