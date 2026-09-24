package com.vitaezy.importproviders.model;

import com.vitaezy.auth.entity.DataSourceType;
import java.util.Map;
import java.util.UUID;

/**
 * Context containing information necessary for an import provider to fetch data.
 *
 * @param userId The ID of the user requesting the import.
 * @param sourceType The data source type.
 * @param params Source-specific parameters (e.g., accessToken, fileId, filePath, fileType).
 */
public record ImportContext(
        UUID userId,
        DataSourceType sourceType,
        Map<String, String> params
) {
}
