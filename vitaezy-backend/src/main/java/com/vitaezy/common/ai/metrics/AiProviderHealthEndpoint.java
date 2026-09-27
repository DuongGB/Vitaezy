package com.vitaezy.common.ai.metrics;

import com.vitaezy.common.ai.config.AiFallbackProperties;
import org.springframework.boot.actuate.endpoint.annotation.Endpoint;
import org.springframework.boot.actuate.endpoint.annotation.ReadOperation;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Custom Actuator endpoint that exposes AI provider health and metrics.
 * Available at /actuator/ai-providers.
 */
@Component
@Endpoint(id = "ai-providers")
public class AiProviderHealthEndpoint {

    private final AiProviderMetrics metrics;
    private final AiFallbackProperties config;

    /**
     * Creates a new AiProviderHealthEndpoint.
     *
     * @param metrics the AI provider metrics tracker
     * @param config  the AI fallback configuration
     */
    public AiProviderHealthEndpoint(AiProviderMetrics metrics, AiFallbackProperties config) {
        this.metrics = metrics;
        this.config = config;
    }

    /**
     * Returns AI provider health information including per-provider stats,
     * configured chains, and global settings.
     *
     * @return a map containing provider health data
     */
    @ReadOperation
    public Map<String, Object> health() {
        Map<String, Object> result = new LinkedHashMap<>();

        Map<String, Object> providers = new LinkedHashMap<>();
        Map<String, AiProviderMetrics.ProviderStatsSnapshot> statsSnapshot = metrics.getSnapshot();

        config.providers().forEach((name, props) -> {
            Map<String, Object> providerInfo = new LinkedHashMap<>();
            providerInfo.put("enabled", props.enabled());
            providerInfo.put("model", props.model());
            providerInfo.put("baseUrl", props.baseUrl());

            AiProviderMetrics.ProviderStatsSnapshot stats = statsSnapshot.get(name);
            if (stats != null) {
                providerInfo.put("totalCalls", stats.totalCalls());
                providerInfo.put("successCount", stats.successCount());
                providerInfo.put("failureCount", stats.failureCount());
                providerInfo.put("fallbackHitCount", stats.fallbackHitCount());
                providerInfo.put("successRate", stats.successRate());
                providerInfo.put("lastSuccessAt", stats.lastSuccessAt());
                providerInfo.put("lastFailureAt", stats.lastFailureAt());
                providerInfo.put("lastErrorMessage", stats.lastErrorMessage());
            }

            providers.put(name, providerInfo);
        });

        result.put("providers", providers);
        result.put("chains", config.chains());
        result.put("fallbackOnAllErrors", config.fallbackOnAllErrors());
        return result;
    }
}
