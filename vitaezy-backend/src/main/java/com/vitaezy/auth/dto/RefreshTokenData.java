package com.vitaezy.auth.dto;

import java.time.Instant;
import java.util.UUID;

/**
 * Data stored in Redis for each active refresh token.
 * Supports token family tracking for rotation theft detection.
 *
 * @param jti       unique token ID
 * @param userId    the owning user's ID
 * @param familyId  token family ID (shared across rotations for theft detection)
 * @param issuedAt  when the token was issued
 * @param expiresAt when the token expires
 */
public record RefreshTokenData(
        String jti,
        UUID userId,
        String familyId,
        Instant issuedAt,
        Instant expiresAt
) {
}
