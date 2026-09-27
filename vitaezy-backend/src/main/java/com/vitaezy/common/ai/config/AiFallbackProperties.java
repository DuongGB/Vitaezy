package com.vitaezy.common.ai.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;
import java.util.Map;

/**
 * Root configuration properties for the AI provider fallback chain.
 * Binds to the {@code app.ai} prefix in application.yml.
 *
 * @param fallbackOnAllErrors if true, any exception triggers fallback; if false, only provider errors do
 * @param providers           map of provider name to its configuration
 * @param chains              map of chain name to ordered list of provider names
 */
@ConfigurationProperties(prefix = "app.ai")
public record AiFallbackProperties(
        boolean fallbackOnAllErrors,
        Map<String, AiProviderProperties> providers,
        Map<String, List<String>> chains
) {
    /** Ensures non-null collections. */
    public AiFallbackProperties {
        if (providers == null) providers = Map.of();
        if (chains == null) chains = Map.of();
    }

    /**
     * Resolves the provider chain for a given chain name.
     * Falls back to the "default" chain if the specific chain is not found.
     *
     * @param chainName the chain name to resolve
     * @return ordered list of provider names
     */
    public List<String> resolveChain(String chainName) {
        return chains.getOrDefault(chainName, chains.getOrDefault("default", List.of()));
    }
}
