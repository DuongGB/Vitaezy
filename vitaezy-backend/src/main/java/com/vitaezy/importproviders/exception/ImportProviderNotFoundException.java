package com.vitaezy.importproviders.exception;

/**
 * Exception thrown when no ImportProvider is found for a given DataSourceType.
 */
public class ImportProviderNotFoundException extends RuntimeException {
    public ImportProviderNotFoundException(String message) {
        super(message);
    }
}
