package com.vitaezy.importproviders.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration for the import providers module.
 */
@Configuration
@EnableConfigurationProperties(ImportProperties.class)
public class ImportConfig {
}
