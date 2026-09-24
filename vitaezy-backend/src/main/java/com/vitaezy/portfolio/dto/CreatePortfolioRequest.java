package com.vitaezy.portfolio.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.Map;
import java.util.UUID;

public record CreatePortfolioRequest(
        @NotNull(message = "cvId is required") UUID cvId,
        UUID templateId,
        @Size(max = 100, message = "Slug tối đa 100 ký tự")
        String slug,
        Map<String, Object> themeConfig,
        Boolean isPublic
) {
}
