package com.vitaezy.cvbuilder.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.Map;

public record CreateCvRequest(
        @NotBlank(message = "Title is required") String title,
        String targetPosition,
        Map<String, Object> personalInfo
) {}
