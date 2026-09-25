package com.vitaezy.portfolio.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Configuration properties for portfolio background cleanup tasks.
 */
@ConfigurationProperties(prefix = "app.portfolio.cleanup")
public record PortfolioCleanupProperties(
        boolean enabled,
        String cron,
        int retentionDays
) {
    public PortfolioCleanupProperties {
        if (retentionDays <= 0) {
            retentionDays = 90;
        }
        if (cron == null || cron.isBlank()) {
            cron = "0 0 3 * * ?";
        }
    }
}
