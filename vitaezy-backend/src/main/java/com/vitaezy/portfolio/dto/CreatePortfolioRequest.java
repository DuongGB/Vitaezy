package com.vitaezy.portfolio.dto;

import jakarta.validation.constraints.NotNull;
import java.util.Map;
import java.util.UUID;

public record CreatePortfolioRequest(
        @NotNull(message = "cvId is required") UUID cvId,
        UUID templateId,
        String slug,
        Map<String, Object> themeConfig
) {
}
