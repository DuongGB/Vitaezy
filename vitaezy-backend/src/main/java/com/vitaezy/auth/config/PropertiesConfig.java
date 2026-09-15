package com.vitaezy.auth.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration class to enable configuration properties.
 */
@Configuration
@EnableConfigurationProperties({JwtProperties.class, AppProperties.class})
public class PropertiesConfig {
}
