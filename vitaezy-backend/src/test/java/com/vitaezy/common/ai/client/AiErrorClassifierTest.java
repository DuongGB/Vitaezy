package com.vitaezy.common.ai.client;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClientException;

import java.io.IOException;
import java.net.ConnectException;
import java.net.SocketTimeoutException;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AiErrorClassifierTest {

    @Test
    @DisplayName("HTTP 429 rate limit should be classified as provider error")
    void rateLimitIsProviderError() {
        Exception ex = new RuntimeException("429 Too Many Requests");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("RESOURCE_EXHAUSTED should be classified as provider error")
    void resourceExhaustedIsProviderError() {
        Exception ex = new RuntimeException("RESOURCE_EXHAUSTED: quota exceeded");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("HTTP 500 should be classified as provider error")
    void http500IsProviderError() {
        Exception ex = new RuntimeException("500 Internal Server Error");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("HTTP 502 Bad Gateway should be classified as provider error")
    void http502IsProviderError() {
        Exception ex = new RuntimeException("502 Bad Gateway");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("HTTP 503 Service Unavailable should be classified as provider error")
    void http503IsProviderError() {
        Exception ex = new RuntimeException("503 Service Unavailable");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("SocketTimeoutException should be classified as provider error")
    void socketTimeoutIsProviderError() {
        Exception ex = new SocketTimeoutException("Read timed out");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("ConnectException should be classified as provider error")
    void connectExceptionIsProviderError() {
        Exception ex = new ConnectException("Connection refused");
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("RestClientException wrapping IOException should be provider error")
    void restClientWithIoExceptionIsProviderError() {
        Exception ex = new RestClientException("I/O error", new IOException("Connection reset"));
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("HTTP 400 Bad Request should NOT be classified as provider error")
    void http400IsNotProviderError() {
        Exception ex = new RuntimeException("400 Bad Request: invalid prompt format");
        assertFalse(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("HTTP 401 Unauthorized should NOT be classified as provider error")
    void http401IsNotProviderError() {
        Exception ex = new RuntimeException("401 Unauthorized: invalid API key");
        assertFalse(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("NullPointerException should NOT be classified as provider error")
    void npeIsNotProviderError() {
        Exception ex = new NullPointerException("something was null");
        assertFalse(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("Generic IllegalArgumentException should NOT be classified as provider error")
    void illegalArgIsNotProviderError() {
        Exception ex = new IllegalArgumentException("Raw text cannot be null");
        assertFalse(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("Nested exception with 429 in cause should be classified as provider error")
    void nestedExceptionWith429InCause() {
        Exception cause = new RuntimeException("RESOURCE_EXHAUSTED: quota limit");
        Exception wrapper = new RuntimeException("AI call failed", cause);
        assertTrue(AiErrorClassifier.isProviderError(wrapper));
    }

    @Test
    @DisplayName("Exception with null message should not crash and return false")
    void nullMessageDoesNotCrash() {
        Exception ex = new RuntimeException((String) null);
        assertFalse(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("IllegalArgumentException containing number 500 should NOT be classified as provider error")
    void illegalArgumentWithNumber500IsNotProviderError() {
        Exception ex = new IllegalArgumentException("Salary must be at least 500 USD per month");
        assertFalse(AiErrorClassifier.isProviderError(ex));
    }

    @Test
    @DisplayName("RestClientResponseException with 500 status should be classified as provider error")
    void restClientResponseExceptionWith500IsProviderError() {
        org.springframework.web.client.HttpServerErrorException ex =
                new org.springframework.web.client.HttpServerErrorException(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR);
        assertTrue(AiErrorClassifier.isProviderError(ex));
    }
}

