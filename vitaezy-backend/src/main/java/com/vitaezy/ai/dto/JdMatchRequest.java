package com.vitaezy.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record JdMatchRequest(
    @NotNull UUID cvId,
    @NotBlank String jobDescription
) {}
