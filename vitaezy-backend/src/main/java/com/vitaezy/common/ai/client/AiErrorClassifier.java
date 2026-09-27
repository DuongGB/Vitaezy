package com.vitaezy.common.ai.client;

import java.io.IOException;
import java.net.ConnectException;
import java.net.SocketTimeoutException;

import org.springframework.web.client.RestClientException;

/**
 * Utility class that classifies exceptions to determine whether they qualify
 * for fallback to the next AI provider in the chain.
 *
 * <p>Provider errors (rate limits, server errors, timeouts) trigger fallback.
 * Client errors (400, 401, 403) and application-level errors do not.</p>
 */
public final class AiErrorClassifier {

    private AiErrorClassifier() {
        // Utility class — no instantiation
    }

    /**
     * Determines if the given exception is a provider-side error that qualifies
     * for fallback to the next provider.
     *
     * @param e the exception to classify
     * @return true if fallback should be attempted
     */
    public static boolean isProviderError(Exception e) {
        String message = extractFullMessage(e);

        // HTTP 429 — rate limit / quota exhausted
        if (containsAny(message, "429", "resource_exhausted", "quota", "rate_limit", "rate limit")) {
            return true;
        }

        // HTTP 5xx — server-side errors
        if (containsAny(message, "500", "502", "503", "504",
                "internal server error", "bad gateway", "service unavailable", "gateway timeout")) {
            return true;
        }

        // Connection / timeout errors
        if (e instanceof SocketTimeoutException
                || e instanceof ConnectException
                || containsAny(message, "timed out", "connection refused", "connection reset")) {
            return true;
        }

        // RestClientException wrapping I/O error
        if (e instanceof RestClientException && e.getCause() instanceof IOException) {
            return true;
        }

        return false;
    }

    private static String extractFullMessage(Exception e) {
        StringBuilder sb = new StringBuilder();
        Throwable current = e;
        while (current != null) {
            if (current.getMessage() != null) {
                sb.append(current.getMessage()).append(" ");
            }
            current = current.getCause();
        }
        return sb.toString().toLowerCase();
    }

    private static boolean containsAny(String text, String... keywords) {
        if (text == null) return false;
        for (String keyword : keywords) {
            if (text.contains(keyword)) return true;
        }
        return false;
    }
}
