package com.vitaezy.auth.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Configuration properties for JWT.
 */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(String secret, long expiration) {
}
