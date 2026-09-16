package com.vitaezy.importproviders.spi;

import com.vitaezy.auth.entity.DataSourceType;
import com.vitaezy.importproviders.model.ImportContext;
import com.vitaezy.importproviders.model.SectionDraft;
import java.util.List;

/**
 * Core interface for all import providers (Adapter Pattern).
 */
public interface ImportProvider {

    /**
     * Checks if this provider supports the given data source type.
     *
     * @param type The data source type.
     * @return true if supported, false otherwise.
     */
    boolean supports(DataSourceType type);

    /**
     * Fetches and normalizes sections from the external source based on the context.
     *
     * @param context The import context containing needed parameters.
     * @return A list of SectionDrafts containing the extracted data.
     */
    List<SectionDraft> fetchSections(ImportContext context);
}
