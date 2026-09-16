package com.vitaezy.storage.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

import java.net.URI;

/**
 * Spring configuration defining beans for S3Client and S3Presigner targeting Cloudflare R2.
 */
@Configuration
@EnableConfigurationProperties(R2StorageProperties.class)
public class R2StorageConfig {

    @Bean
    public S3Client s3Client(R2StorageProperties properties) {
        String accessKey = (properties.accessKeyId() != null && !properties.accessKeyId().isBlank())
                ? properties.accessKeyId()
                : "placeholder-access-key";
        String secretKey = (properties.secretAccessKey() != null && !properties.secretAccessKey().isBlank())
                ? properties.secretAccessKey()
                : "placeholder-secret-key";

        AwsBasicCredentials credentials = AwsBasicCredentials.create(accessKey, secretKey);

        S3Configuration s3Configuration = S3Configuration.builder()
                .pathStyleAccessEnabled(true)
                .build();

        return S3Client.builder()
                .endpointOverride(URI.create(properties.getEndpoint()))
                .credentialsProvider(StaticCredentialsProvider.create(credentials))
                .region(Region.of("auto"))
                .serviceConfiguration(s3Configuration)
                .build();
    }

    @Bean
    public S3Presigner s3Presigner(R2StorageProperties properties) {
        String accessKey = (properties.accessKeyId() != null && !properties.accessKeyId().isBlank())
                ? properties.accessKeyId()
                : "placeholder-access-key";
        String secretKey = (properties.secretAccessKey() != null && !properties.secretAccessKey().isBlank())
                ? properties.secretAccessKey()
                : "placeholder-secret-key";

        AwsBasicCredentials credentials = AwsBasicCredentials.create(accessKey, secretKey);

        S3Configuration s3Configuration = S3Configuration.builder()
                .pathStyleAccessEnabled(true)
                .build();

        return S3Presigner.builder()
                .endpointOverride(URI.create(properties.getEndpoint()))
                .credentialsProvider(StaticCredentialsProvider.create(credentials))
                .region(Region.of("auto"))
                .serviceConfiguration(s3Configuration)
                .build();
    }
}
