package com.vitaezy.cvbuilder.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.UUID;

public record ReorderRequest(
        @NotNull(message = "Items list cannot be null") List<ReorderItem> items
) {
    public record ReorderItem(
            UUID sectionId,
            int orderIndex
    ) {}
}
