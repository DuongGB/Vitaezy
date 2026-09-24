package com.vitaezy.importproviders.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import java.util.List;

/**
 * Configuration properties for the import module.
 */
@ConfigurationProperties(prefix = "app.import")
public record ImportProperties(
        long maxFileSizeBytes,
        List<String> allowedFileTypes,
        GitHubConfig github
) {
    public record GitHubConfig(
            String apiBaseUrl,
            int maxRepos
    ) {
    }
}
