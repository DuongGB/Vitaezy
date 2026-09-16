package com.vitaezy.storage.dto;

import java.time.Instant;

/**
 * Encapsulates a presigned URL response for temporary upload or download access.
 *
 * @param url The presigned URL with authentication signature
 * @param expiresAt The timestamp when this URL becomes invalid
 * @param objectKey The storage key in the bucket
 */
public record PresignedUrlResponse(
        String url,
        Instant expiresAt,
        String objectKey
) {}
