package com.vitaezy.importproviders.provider;

import com.vitaezy.auth.entity.DataSourceType;
import com.vitaezy.importproviders.model.ImportContext;
import com.vitaezy.importproviders.model.SectionDraft;
import com.vitaezy.importproviders.spi.ImportProvider;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

/**
 * Provider for MANUAL data source type.
 * Default fallback returning an empty list.
 */
@Component
public class ManualProvider implements ImportProvider {

    @Override
    public boolean supports(DataSourceType type) {
        return DataSourceType.MANUAL.equals(type);
    }

    @Override
    public List<SectionDraft> fetchSections(ImportContext context) {
        // Users will add sections manually through the UI.
        return Collections.emptyList();
    }
}
