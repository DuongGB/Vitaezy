package com.vitaezy.storage.service;

import com.vitaezy.storage.dto.PresignedUrlResponse;
import com.vitaezy.storage.dto.UploadResult;

import java.io.InputStream;
import java.time.Duration;

/**
 * Common storage interface abstracting object storage interactions across the system.
 */
public interface StorageService {

    /**
     * Uploads in-memory byte content to storage.
     *
     * @param objectKey The destination path/key in the storage bucket
     * @param content The byte array payload
     * @param contentType The MIME content type (e.g., application/pdf, application/json)
     * @return UploadResult containing metadata
     */
    UploadResult upload(String objectKey, byte[] content, String contentType);

    /**
     * Uploads streamed content to storage.
     *
     * @param objectKey The destination path/key in the storage bucket
     * @param inputStream The input stream carrying file bytes
     * @param contentLength Total size in bytes
     * @param contentType The MIME content type
     * @return UploadResult containing metadata
     */
    UploadResult upload(String objectKey, InputStream inputStream, long contentLength, String contentType);

    /**
     * Generates a temporary Presigned URL for secure download access.
     *
     * @param objectKey The key of the target object
     * @param duration How long the URL remains valid (defaults to configured properties if null)
     * @return PresignedUrlResponse
     */
    PresignedUrlResponse generatePresignedDownloadUrl(String objectKey, Duration duration);

    /**
     * Generates a temporary Presigned URL for client-side direct uploading.
     *
     * @param objectKey The key where client will upload the file
     * @param duration How long the URL remains valid
     * @param contentType Expected MIME content type
     * @return PresignedUrlResponse
     */
    PresignedUrlResponse generatePresignedUploadUrl(String objectKey, Duration duration, String contentType);

    /**
     * Deletes an object from storage by key.
     *
     * @param objectKey Target object key
     */
    void delete(String objectKey);

    /**
     * Checks if an object exists in storage.
     *
     * @param objectKey Target object key
     * @return true if object exists, false otherwise
     */
    boolean exists(String objectKey);

    /**
     * Resolves a public URL if a CDN or custom domain is configured, otherwise generates a presigned download URL.
     *
     * @param objectKey Target object key
     * @return Usable HTTP/HTTPS URL string
     */
    String getPublicOrPresignedUrl(String objectKey);
}
