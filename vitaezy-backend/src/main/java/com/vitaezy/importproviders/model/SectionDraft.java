package com.vitaezy.importproviders.model;

import java.util.Map;

/**
 * Represents a standardized draft of a CV/Portfolio section fetched from an external source.
 *
 * @param type The type of the section.
 * @param title The title of the section.
 * @param content Flexible data content (JSONB-compatible).
 * @param sourceProvider The origin of the data (e.g., "GITHUB", "MANUAL", "FILE_UPLOAD").
 * @param suggestedOrder The suggested display order of this section.
 */
public record SectionDraft(
        SectionType type,
        String title,
        Map<String, Object> content,
        String sourceProvider,
        int suggestedOrder
) {
}
