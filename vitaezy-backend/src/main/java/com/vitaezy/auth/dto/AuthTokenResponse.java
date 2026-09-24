package com.vitaezy.auth.dto;

/**
 * Holds a pair of tokens returned after authentication.
 *
 * @param accessToken  the short-lived JWT access token
 * @param tokenType    the token type (always "Bearer")
 * @param expiresIn    access token TTL in seconds
 */
public record AuthTokenResponse(
        String accessToken,
        String tokenType,
        long expiresIn
) {
    public AuthTokenResponse(String accessToken, long expiresInMs) {
        this(accessToken, "Bearer", expiresInMs / 1000);
    }
}
