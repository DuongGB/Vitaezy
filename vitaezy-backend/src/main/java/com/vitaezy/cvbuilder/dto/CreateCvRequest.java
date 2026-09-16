package com.vitaezy.cvbuilder.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateCvRequest(
        @NotBlank(message = "Title is required") String title,
        String targetPosition
) {}
