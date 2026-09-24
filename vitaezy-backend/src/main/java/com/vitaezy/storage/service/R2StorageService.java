package com.vitaezy.storage.service;

import com.vitaezy.storage.config.R2StorageProperties;
import com.vitaezy.storage.dto.PresignedUrlResponse;
import com.vitaezy.storage.dto.UploadResult;
import com.vitaezy.storage.exception.StorageException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.*;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.PresignedGetObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PresignedPutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Duration;
import java.time.Instant;

/**
 * StorageService implementation connecting to Cloudflare R2 using AWS SDK v2.
 * Includes graceful local fallback when credentials are not configured for offline development.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class R2StorageService implements StorageService {

    private final S3Client s3Client;
    private final S3Presigner s3Presigner;
    private final R2StorageProperties properties;

    @Override
    public UploadResult upload(String objectKey, byte[] content, String contentType) {
        if (!properties.isConfigured()) {
            log.warn("Cloudflare R2 is not configured. Falling back to local temp storage for key: {}", objectKey);
            return handleLocalFallback(objectKey, content, contentType);
        }

        try {
            PutObjectRequest putRequest = PutObjectRequest.builder()
                    .bucket(properties.bucketName())
                    .key(objectKey)
                    .contentType(contentType)
                    .contentLength((long) content.length)
                    .build();

            s3Client.putObject(putRequest, RequestBody.fromBytes(content));
            log.info("Successfully uploaded object to Cloudflare R2: bucket={}, key={}, size={} bytes",
                    properties.bucketName(), objectKey, content.length);

            String publicUrl = resolvePublicUrl(objectKey);
            return new UploadResult(objectKey, publicUrl, content.length, contentType);
        } catch (Exception e) {
            log.error("Failed to upload object to Cloudflare R2: key={}", objectKey, e);
            throw new StorageException("Failed to upload object to Cloudflare R2: " + e.getMessage(), e);
        }
    }

    @Override
    public UploadResult upload(String objectKey, InputStream inputStream, long contentLength, String contentType) {
        if (!properties.isConfigured()) {
            log.warn("Cloudflare R2 is not configured. Falling back to local temp storage for stream key: {}", objectKey);
            try {
                byte[] bytes = inputStream.readAllBytes();
                return handleLocalFallback(objectKey, bytes, contentType);
            } catch (Exception e) {
                throw new StorageException("Failed to read input stream for local fallback: " + e.getMessage(), e);
            }
        }

        try {
            PutObjectRequest putRequest = PutObjectRequest.builder()
                    .bucket(properties.bucketName())
                    .key(objectKey)
                    .contentType(contentType)
                    .contentLength(contentLength)
                    .build();

            s3Client.putObject(putRequest, RequestBody.fromInputStream(inputStream, contentLength));
            log.info("Successfully streamed object to Cloudflare R2: bucket={}, key={}, size={} bytes",
                    properties.bucketName(), objectKey, contentLength);

            String publicUrl = resolvePublicUrl(objectKey);
            return new UploadResult(objectKey, publicUrl, contentLength, contentType);
        } catch (Exception e) {
            log.error("Failed to stream object to Cloudflare R2: key={}", objectKey, e);
            throw new StorageException("Failed to upload stream to Cloudflare R2: " + e.getMessage(), e);
        }
    }

    @Override
    public PresignedUrlResponse generatePresignedDownloadUrl(String objectKey, Duration duration) {
        Duration expiration = (duration != null)
                ? duration
                : Duration.ofMinutes(properties.getDurationMinutesOrDefault());

        if (!properties.isConfigured()) {
            Path localFile = Paths.get(System.getProperty("java.io.tmpdir"), "vitaezy_storage", objectKey);
            return new PresignedUrlResponse(localFile.toUri().toString(), Instant.now().plus(expiration), objectKey);
        }

        try {
            GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                    .bucket(properties.bucketName())
                    .key(objectKey)
                    .build();

            GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
                    .signatureDuration(expiration)
                    .getObjectRequest(getObjectRequest)
                    .build();

            PresignedGetObjectRequest presigned = s3Presigner.presignGetObject(presignRequest);
            Instant expiresAt = Instant.now().plus(expiration);

            return new PresignedUrlResponse(presigned.url().toString(), expiresAt, objectKey);
        } catch (Exception e) {
            log.error("Failed to generate presigned download URL for key={}", objectKey, e);
            throw new StorageException("Failed to generate presigned download URL: " + e.getMessage(), e);
        }
    }

    @Override
    public PresignedUrlResponse generatePresignedUploadUrl(String objectKey, Duration duration, String contentType) {
        Duration expiration = (duration != null)
                ? duration
                : Duration.ofMinutes(properties.getDurationMinutesOrDefault());

        if (!properties.isConfigured()) {
            Path localFile = Paths.get(System.getProperty("java.io.tmpdir"), "vitaezy_storage", objectKey);
            return new PresignedUrlResponse(localFile.toUri().toString(), Instant.now().plus(expiration), objectKey);
        }

        try {
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                    .bucket(properties.bucketName())
                    .key(objectKey)
                    .contentType(contentType)
                    .build();

            PutObjectPresignRequest presignRequest = PutObjectPresignRequest.builder()
                    .signatureDuration(expiration)
                    .putObjectRequest(putObjectRequest)
                    .build();

            PresignedPutObjectRequest presigned = s3Presigner.presignPutObject(presignRequest);
            Instant expiresAt = Instant.now().plus(expiration);

            return new PresignedUrlResponse(presigned.url().toString(), expiresAt, objectKey);
        } catch (Exception e) {
            log.error("Failed to generate presigned upload URL for key={}", objectKey, e);
            throw new StorageException("Failed to generate presigned upload URL: " + e.getMessage(), e);
        }
    }

    @Override
    public void delete(String objectKey) {
        if (!properties.isConfigured()) {
            try {
                Path localFile = Paths.get(System.getProperty("java.io.tmpdir"), "vitaezy_storage", objectKey);
                Files.deleteIfExists(localFile);
            } catch (Exception ignored) {}
            return;
        }

        try {
            DeleteObjectRequest deleteRequest = DeleteObjectRequest.builder()
                    .bucket(properties.bucketName())
                    .key(objectKey)
                    .build();

            s3Client.deleteObject(deleteRequest);
            log.info("Deleted object from Cloudflare R2: key={}", objectKey);
        } catch (Exception e) {
            log.error("Failed to delete object from Cloudflare R2: key={}", objectKey, e);
            throw new StorageException("Failed to delete object: " + e.getMessage(), e);
        }
    }

    @Override
    public boolean exists(String objectKey) {
        if (!properties.isConfigured()) {
            Path localFile = Paths.get(System.getProperty("java.io.tmpdir"), "vitaezy_storage", objectKey);
            return Files.exists(localFile);
        }

        try {
            HeadObjectRequest headRequest = HeadObjectRequest.builder()
                    .bucket(properties.bucketName())
                    .key(objectKey)
                    .build();

            s3Client.headObject(headRequest);
            return true;
        } catch (NoSuchKeyException e) {
            return false;
        } catch (Exception e) {
            log.warn("Failed to check existence for key={}: {}", objectKey, e.getMessage());
            return false;
        }
    }

    @Override
    public String getPublicOrPresignedUrl(String objectKey) {
        String publicUrl = resolvePublicUrl(objectKey);
        if (publicUrl != null) {
            return publicUrl;
        }
        return generatePresignedDownloadUrl(objectKey, Duration.ofMinutes(properties.getDurationMinutesOrDefault())).url();
    }

    private String resolvePublicUrl(String objectKey) {
        if (properties.publicDomain() != null && !properties.publicDomain().isBlank()) {
            String domain = properties.publicDomain().replaceAll("/+$", "");
            return domain + "/" + objectKey;
        }
        return null;
    }

    private UploadResult handleLocalFallback(String objectKey, byte[] content, String contentType) {
        try {
            Path dir = Paths.get(System.getProperty("java.io.tmpdir"), "vitaezy_storage");
            Path target = dir.resolve(objectKey).normalize();
            if (!target.startsWith(dir)) {
                throw new StorageException("Invalid object key path traversal");
            }
            if (target.getParent() != null) {
                Files.createDirectories(target.getParent());
            }
            Files.write(target, content);
            return new UploadResult(objectKey, target.toUri().toString(), content.length, contentType);
        } catch (Exception e) {
            throw new StorageException("Failed to write to local storage fallback: " + e.getMessage(), e);
        }
    }
}
