package com.vitaezy.ai.dto;

import jakarta.validation.constraints.NotBlank;

public record BulletPointRequest(
    @NotBlank String jobDescription,
    @NotBlank String experienceText
) {}
