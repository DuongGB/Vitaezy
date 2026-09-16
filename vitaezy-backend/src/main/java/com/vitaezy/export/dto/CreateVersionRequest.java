package com.vitaezy.export.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateVersionRequest(
        @NotNull(message = "CV ID is required")
        UUID cvId,

        String label
) {
}
