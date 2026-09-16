package com.vitaezy.storage.dto;

/**
 * Result data returned after a successful file upload to Cloudflare R2.
 *
 * @param objectKey The unique storage key path in the bucket
 * @param publicUrl Public URL if custom domain or CDN is configured, otherwise null
 * @param sizeBytes Size of the uploaded file in bytes
 * @param contentType MIME type of the uploaded object
 */
public record UploadResult(
        String objectKey,
        String publicUrl,
        long sizeBytes,
        String contentType
) {}
