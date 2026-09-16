package com.vitaezy.cvbuilder.dto;

import com.vitaezy.cvbuilder.entity.Section;
import com.vitaezy.importproviders.model.SectionType;

import java.util.Map;
import java.util.UUID;

public record SectionDto(
        UUID id,
        SectionType type,
        String title,
        Map<String, Object> content,
        int orderIndex,
        boolean visible
) {
    public static SectionDto from(Section section) {
        return new SectionDto(
                section.getId(),
                section.getType(),
                section.getTitle(),
                section.getContent(),
                section.getOrderIndex(),
                section.isVisible()
        );
    }
}
