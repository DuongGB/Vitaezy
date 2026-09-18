package com.vitaezy.auth.service;

import com.vitaezy.auth.dto.RefreshTokenData;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

/**
 * Service for JWT token revocation using Redis.
 *
 * <p>Manages two concerns:
 * <ul>
 *   <li><b>Access token blacklisting</b>: stores revoked jti values with auto-expiring TTL</li>
 *   <li><b>Refresh token lifecycle</b>: stores token metadata for rotation and family-based revocation</li>
 * </ul>
 *
 * <p>Redis key patterns:
 * <ul>
 *   <li>{@code auth:blacklist:{jti}} — blacklisted access token (TTL = remaining token lifetime)</li>
 *   <li>{@code auth:refresh:{jti}} — refresh token metadata hash</li>
 *   <li>{@code auth:family:{familyId}} — set of jti values in a token family</li>
 *   <li>{@code auth:user-families:{userId}} — set of family IDs belonging to a user</li>
 * </ul>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class TokenRevocationService {

    private static final String BLACKLIST_PREFIX = "auth:blacklist:";
    private static final String REFRESH_PREFIX = "auth:refresh:";
    private static final String FAMILY_PREFIX = "auth:family:";
    private static final String USER_FAMILIES_PREFIX = "auth:user-families:";

    private final StringRedisTemplate redisTemplate;

    // ========================
    // Access Token Blacklisting
    // ========================

    /**
     * Blacklists an access token by its jti.
     * The entry auto-expires when the original token would have expired.
     *
     * @param jti          the unique token ID
     * @param remainingTtl the remaining lifetime of the token
     */
    public void blacklistAccessToken(String jti, Duration remainingTtl) {
        if (remainingTtl.isNegative() || remainingTtl.isZero()) {
            log.debug("Token {} already expired, no need to blacklist", jti);
            return;
        }
        String key = BLACKLIST_PREFIX + jti;
        redisTemplate.opsForValue().set(key, "revoked", remainingTtl);
        log.debug("Blacklisted access token jti={} for {}s", jti, remainingTtl.toSeconds());
    }

    /**
     * Checks if an access token has been blacklisted.
     *
     * @param jti the unique token ID
     * @return true if the token is revoked
     */
    public boolean isAccessTokenBlacklisted(String jti) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(BLACKLIST_PREFIX + jti));
    }

    // ========================
    // Refresh Token Lifecycle
    // ========================

    /**
     * Stores refresh token metadata in Redis.
     * Also maintains family and user-family indexes for efficient revocation.
     *
     * @param data    the refresh token metadata
     * @param ttl     the token TTL
     */
    public void storeRefreshToken(RefreshTokenData data, Duration ttl) {
        String key = REFRESH_PREFIX + data.jti();
        Map<String, String> hash = Map.of(
                "userId", data.userId().toString(),
                "familyId", data.familyId(),
                "issuedAt", data.issuedAt().toString(),
                "expiresAt", data.expiresAt().toString(),
                "revoked", "false"
        );
        redisTemplate.opsForHash().putAll(key, hash);
        redisTemplate.expire(key, ttl);

        // Add to family set
        String familyKey = FAMILY_PREFIX + data.familyId();
        redisTemplate.opsForSet().add(familyKey, data.jti());
        redisTemplate.expire(familyKey, ttl);

        // Add family to user's family set
        String userFamiliesKey = USER_FAMILIES_PREFIX + data.userId();
        redisTemplate.opsForSet().add(userFamiliesKey, data.familyId());
        redisTemplate.expire(userFamiliesKey, ttl);

        log.debug("Stored refresh token jti={} family={} user={}", data.jti(), data.familyId(), data.userId());
    }

    /**
     * Validates that a refresh token exists in Redis and has not been revoked.
     *
     * @param jti the refresh token's jti
     * @return true if the token is valid and not revoked
     */
    public boolean isRefreshTokenValid(String jti) {
        String key = REFRESH_PREFIX + jti;
        Object revoked = redisTemplate.opsForHash().get(key, "revoked");
        return revoked != null && "false".equals(revoked.toString());
    }

    /**
     * Retrieves the user ID associated with a refresh token.
     *
     * @param jti the refresh token's jti
     * @return the user ID, or null if not found
     */
    public UUID getUserIdFromRefreshToken(String jti) {
        Object userId = redisTemplate.opsForHash().get(REFRESH_PREFIX + jti, "userId");
        return userId != null ? UUID.fromString(userId.toString()) : null;
    }

    /**
     * Retrieves the family ID associated with a refresh token.
     *
     * @param jti the refresh token's jti
     * @return the family ID, or null if not found
     */
    public String getFamilyIdFromRefreshToken(String jti) {
        Object familyId = redisTemplate.opsForHash().get(REFRESH_PREFIX + jti, "familyId");
        return familyId != null ? familyId.toString() : null;
    }

    /**
     * Revokes a single refresh token by marking it as revoked.
     *
     * @param jti the refresh token's jti
     */
    public void revokeRefreshToken(String jti) {
        String key = REFRESH_PREFIX + jti;
        if (Boolean.TRUE.equals(redisTemplate.hasKey(key))) {
            redisTemplate.opsForHash().put(key, "revoked", "true");
            log.debug("Revoked refresh token jti={}", jti);
        }
    }

    /**
     * Revokes all refresh tokens in a token family.
     * This is triggered when refresh token reuse (theft) is detected.
     *
     * @param familyId the token family ID
     */
    public void revokeTokenFamily(String familyId) {
        String familyKey = FAMILY_PREFIX + familyId;
        Set<String> jtis = redisTemplate.opsForSet().members(familyKey);
        if (jtis != null) {
            for (String jti : jtis) {
                revokeRefreshToken(jti);
            }
            log.warn("Revoked entire token family={} ({} tokens) — possible token theft detected", familyId, jtis.size());
        }
    }

    /**
     * Revokes all refresh tokens for a user across all devices.
     * Used for "logout all devices" or when account is compromised.
     *
     * @param userId the user's UUID
     */
    public void revokeAllUserTokens(UUID userId) {
        String userFamiliesKey = USER_FAMILIES_PREFIX + userId;
        Set<String> families = redisTemplate.opsForSet().members(userFamiliesKey);
        if (families != null) {
            for (String familyId : families) {
                revokeTokenFamily(familyId);
            }
            log.info("Revoked all token families for user={} ({} families)", userId, families.size());
        }
    }

    /**
     * Checks if a refresh token was already used (for rotation theft detection).
     * A token is considered "already used" if it exists but is marked as revoked.
     *
     * @param jti the refresh token's jti
     * @return true if this token was already rotated (possibly stolen)
     */
    public boolean isRefreshTokenAlreadyUsed(String jti) {
        String key = REFRESH_PREFIX + jti;
        Object revoked = redisTemplate.opsForHash().get(key, "revoked");
        return revoked != null && "true".equals(revoked.toString());
    }
}
