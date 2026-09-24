package com.vitaezy.cvparser.exception;

/**
 * Exception thrown when CV parsing fails.
 */
public class CvParsingException extends RuntimeException {

    /**
     * Constructs a new CvParsingException.
     *
     * @param message the detail message
     * @param rawText the raw text that failed to parse
     * @param cause   the cause
     */
    public CvParsingException(String message, String rawText, Throwable cause) {
        super(message + (rawText != null ? " - Snippet: " + getSnippet(rawText) : ""), cause);
    }

    private static String getSnippet(String text) {
        if (text == null) return "null";
        return text.length() > 200 ? text.substring(0, 200) + "..." : text;
    }
}
