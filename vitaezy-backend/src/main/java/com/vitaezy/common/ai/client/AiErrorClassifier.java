package com.vitaezy.common.ai.client;

import java.io.IOException;
import java.net.ConnectException;
import java.net.SocketTimeoutException;
import java.util.regex.Pattern;

import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

/**
 * Utility class that classifies exceptions to determine whether they qualify
 * for fallback to the next AI provider in the chain.
 *
 * <p>Provider errors (rate limits, server errors, timeouts) trigger fallback.
 * Client errors (400, 401, 403) and application-level errors do not.</p>
 */
public final class AiErrorClassifier {

    private static final Pattern STATUS_429 = Pattern.compile(".*\\b429\\b.*");
    private static final Pattern STATUS_5XX = Pattern.compile(".*\\b50[0234]\\b.*");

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
        // 1. Direct status code check on RestClientResponseException in the exception chain
        Throwable current = e;
        while (current != null) {
            if (current instanceof RestClientResponseException rcre) {
                int status = rcre.getStatusCode().value();
                if (status == 429 || (status >= 500 && status < 600)) {
                    return true;
                }
            }
            if (current instanceof SocketTimeoutException || current instanceof ConnectException) {
                return true;
            }
            current = current.getCause();
        }

        // 2. Client-side exceptions without HTTP causes should not trigger fallback
        if (e instanceof IllegalArgumentException
                || e instanceof NullPointerException
                || e instanceof IllegalStateException) {
            return false;
        }

        String message = extractFullMessage(e);

        // HTTP 429 — rate limit / quota exhausted
        if (containsAny(message, "resource_exhausted", "quota", "rate_limit", "rate limit")
                || STATUS_429.matcher(message).matches()) {
            return true;
        }

        // HTTP 5xx — server-side errors
        if (containsAny(message, "internal server error", "bad gateway",
                "service unavailable", "gateway timeout")
                || STATUS_5XX.matcher(message).matches()) {
            return true;
        }

        // Connection / timeout errors
        if (containsAny(message, "timed out", "connection refused", "connection reset")) {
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
