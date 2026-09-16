package com.vitaezy.ai.dto;

import jakarta.validation.constraints.NotBlank;

public record RewriteRequest(
    @NotBlank String text,
    @NotBlank String tone,
    String context
) {}
