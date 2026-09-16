package com.vitaezy.storage.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Type-safe configuration properties for Cloudflare R2 object storage.
 *
 * @param accountId Cloudflare Account ID (32 hex characters)
 * @param accessKeyId R2 API Token Access Key ID
 * @param secretAccessKey R2 API Token Secret Access Key
 * @param bucketName Cloudflare R2 Bucket name
 * @param publicDomain Optional custom domain or *.r2.dev URL for public assets
 * @param customEndpoint Optional override endpoint (e.g. for local S3/MinIO testing)
 * @param presignedUrlDurationMinutes Expiration duration for presigned download/upload links
 */
@ConfigurationProperties(prefix = "app.storage.r2")
public record R2StorageProperties(
        String accountId,
        String accessKeyId,
        String secretAccessKey,
        String bucketName,
        String publicDomain,
        String customEndpoint,
        Integer presignedUrlDurationMinutes
) {
    /**
     * Resolves the expiration minutes for presigned URLs with default of 30 minutes.
     */
    public int getDurationMinutesOrDefault() {
        return (presignedUrlDurationMinutes != null && presignedUrlDurationMinutes > 0)
                ? presignedUrlDurationMinutes
                : 30;
    }

    /**
     * Resolves the S3 endpoint for Cloudflare R2 or custom override.
     */
    public String getEndpoint() {
        if (customEndpoint != null && !customEndpoint.isBlank()) {
            return customEndpoint.trim();
        }
        if (accountId != null && !accountId.isBlank()) {
            return "https://" + accountId.trim() + ".r2.cloudflarestorage.com";
        }
        // Fallback endpoint when running locally without explicit credentials
        return "https://dummy-account.r2.cloudflarestorage.com";
    }

    /**
     * Checks whether valid credentials are provided for remote storage.
     */
    public boolean isConfigured() {
        return accessKeyId != null && !accessKeyId.isBlank()
                && secretAccessKey != null && !secretAccessKey.isBlank()
                && bucketName != null && !bucketName.isBlank();
    }
}
