package com.vitaezy.auth.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import java.util.List;

/**
 * Application wide properties bound from application.yml under the 'app' prefix.
 */
@ConfigurationProperties(prefix = "app")
public record AppProperties(Cors cors, Admin admin) {

    /**
     * CORS configuration.
     */
    public record Cors(List<String> allowedOrigins) {}

    /**
     * Admin configuration.
     * Emails listed here will be automatically assigned the ADMIN role upon first OAuth2 login.
     */
    public record Admin(List<String> emails) {}
}
