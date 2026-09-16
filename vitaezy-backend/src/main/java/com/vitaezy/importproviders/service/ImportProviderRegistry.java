package com.vitaezy.importproviders.service;

import com.vitaezy.auth.entity.DataSourceType;
import com.vitaezy.importproviders.exception.ImportProviderNotFoundException;
import com.vitaezy.importproviders.spi.ImportProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import java.util.List;

/**
 * Registry holding all available import providers.
 */
@Component
@RequiredArgsConstructor
public class ImportProviderRegistry {

    private final List<ImportProvider> providers;

    /**
     * Gets a provider for the given data source type.
     *
     * @param type The data source type.
     * @return The corresponding ImportProvider.
     * @throws ImportProviderNotFoundException if no provider supports the given type.
     */
    public ImportProvider getProvider(DataSourceType type) {
        return providers.stream()
                .filter(provider -> provider.supports(type))
                .findFirst()
                .orElseThrow(() -> new ImportProviderNotFoundException("No import provider found for type: " + type));
    }

    /**
     * Returns a list of all registered providers.
     *
     * @return All registered ImportProvider instances.
     */
    public List<ImportProvider> getAllProviders() {
        return providers;
    }
}
