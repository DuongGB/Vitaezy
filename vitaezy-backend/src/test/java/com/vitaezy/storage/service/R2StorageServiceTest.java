package com.vitaezy.storage.service;

import com.vitaezy.storage.config.R2StorageProperties;
import com.vitaezy.storage.dto.PresignedUrlResponse;
import com.vitaezy.storage.dto.UploadResult;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectResponse;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.PresignedGetObjectRequest;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class R2StorageServiceTest {

    @Mock
    private S3Client s3Client;

    @Mock
    private S3Presigner s3Presigner;

    private R2StorageProperties configuredProperties;
    private R2StorageProperties unconfiguredProperties;

    @BeforeEach
    void setUp() {
        configuredProperties = new R2StorageProperties(
                "test-account-id",
                "test-access-key",
                "test-secret-key",
                "test-bucket",
                "https://cdn.vitaezy.com",
                null,
                30
        );

        unconfiguredProperties = new R2StorageProperties(
                null,
                null,
                null,
                null,
                null,
                null,
                30
        );
    }

    @Test
    @DisplayName("Should upload file to Cloudflare R2 when credentials are provided")
    void testUploadWithConfiguredCredentials() {
        R2StorageService storageService = new R2StorageService(s3Client, s3Presigner, configuredProperties);
        when(s3Client.putObject(any(PutObjectRequest.class), any(RequestBody.class)))
                .thenReturn(PutObjectResponse.builder().build());

        byte[] content = "Hello Vitaezy R2".getBytes(StandardCharsets.UTF_8);
        UploadResult result = storageService.upload("exports/123/cv.pdf", content, "application/pdf");

        assertThat(result).isNotNull();
        assertThat(result.objectKey()).isEqualTo("exports/123/cv.pdf");
        assertThat(result.publicUrl()).isEqualTo("https://cdn.vitaezy.com/exports/123/cv.pdf");
        assertThat(result.sizeBytes()).isEqualTo(content.length);

        verify(s3Client, times(1)).putObject(any(PutObjectRequest.class), any(RequestBody.class));
    }

    @Test
    @DisplayName("Should fallback gracefully to local storage when credentials are empty")
    void testUploadWithLocalFallback() {
        R2StorageService storageService = new R2StorageService(s3Client, s3Presigner, unconfiguredProperties);

        byte[] content = "Offline test data".getBytes(StandardCharsets.UTF_8);
        UploadResult result = storageService.upload("test/fallback.json", content, "application/json");

        assertThat(result).isNotNull();
        assertThat(result.objectKey()).isEqualTo("test/fallback.json");
        assertThat(result.sizeBytes()).isEqualTo(content.length);
        verifyNoInteractions(s3Client);
    }

    @Test
    @DisplayName("Should generate presigned download URL when configured")
    void testGeneratePresignedDownloadUrl() throws Exception {
        R2StorageService storageService = new R2StorageService(s3Client, s3Presigner, configuredProperties);

        PresignedGetObjectRequest presignedRequest = mock(PresignedGetObjectRequest.class);
        when(presignedRequest.url()).thenReturn(URI.create("https://test-bucket.r2.cloudflarestorage.com/exports/cv.pdf?token=xyz").toURL());
        when(s3Presigner.presignGetObject(any(GetObjectPresignRequest.class))).thenReturn(presignedRequest);

        PresignedUrlResponse response = storageService.generatePresignedDownloadUrl("exports/cv.pdf", Duration.ofMinutes(15));

        assertThat(response).isNotNull();
        assertThat(response.url()).contains("token=xyz");
        assertThat(response.objectKey()).isEqualTo("exports/cv.pdf");
    }
}
