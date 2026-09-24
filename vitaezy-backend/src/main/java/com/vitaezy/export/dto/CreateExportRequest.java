package com.vitaezy.export.dto;

import com.vitaezy.export.entity.ExportFormat;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateExportRequest(
        @NotNull(message = "CV ID is required")
        UUID cvId,

        @NotNull(message = "Export format is required")
        ExportFormat format
) {
}
