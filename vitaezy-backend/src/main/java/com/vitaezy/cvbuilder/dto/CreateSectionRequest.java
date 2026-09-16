package com.vitaezy.cvbuilder.dto;

import com.vitaezy.importproviders.model.SectionType;
import jakarta.validation.constraints.NotNull;

import java.util.Map;

public record CreateSectionRequest(
        @NotNull(message = "Section type is required") SectionType type,
        String title,
        Map<String, Object> content
) {}
