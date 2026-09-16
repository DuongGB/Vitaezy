package com.vitaezy.portfolio.dto;

import com.vitaezy.portfolio.entity.Template;
import com.vitaezy.portfolio.entity.TemplateCategory;

import java.util.Map;
import java.util.UUID;

public record TemplateDto(
        UUID id,
        String name,
        TemplateCategory category,
        String description,
        String thumbnailUrl,
        Map<String, Object> layoutConfig,
        boolean isDefault
) {
    public static TemplateDto from(Template template) {
        if (template == null) return null;
        return new TemplateDto(
                template.getId(),
                template.getName(),
                template.getCategory(),
                template.getDescription(),
                template.getThumbnailUrl(),
                template.getLayoutConfig(),
                template.isDefault()
        );
    }
}
