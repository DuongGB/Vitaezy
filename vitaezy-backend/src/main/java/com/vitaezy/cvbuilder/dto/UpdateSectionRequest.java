package com.vitaezy.cvbuilder.dto;

import java.util.Map;

public record UpdateSectionRequest(
        String title,
        Map<String, Object> content,
        Boolean visible
) {}
