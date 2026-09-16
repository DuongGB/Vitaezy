package com.vitaezy.importproviders.exception;

/**
 * Exception thrown when an error occurs during file processing.
 */
public class FileProcessingException extends RuntimeException {
    public FileProcessingException(String message) {
        super(message);
    }

    public FileProcessingException(String message, Throwable cause) {
        super(message, cause);
    }
}
