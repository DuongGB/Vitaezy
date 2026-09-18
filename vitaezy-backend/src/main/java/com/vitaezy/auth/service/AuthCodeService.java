package com.vitaezy.auth.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.UUID;

/**
 * Service for managing short-lived, one-time-use authorization codes.
 * Used during OAuth2 callback to avoid passing JWT tokens in URL query parameters.
 *
 * <p>Flow:
 * <ol>
 *   <li>OAuth2 success → generate auth code → store in Redis (30s TTL)</li>
 *   <li>Redirect to frontend with {@code ?code=AUTH_CODE}</li>
 *   <li>Frontend calls {@code POST /auth/exchange} with the code</li>
 *   <li>Backend exchanges code for access token + refresh token cookie</li>
 * </ol>
 *
 * <p>Redis key pattern: {@code auth:code:{code}} → userId value
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthCodeService {

    private static final String CODE_PREFIX = "auth:code:";
    private static final Duration CODE_TTL = Duration.ofSeconds(30);

    private final StringRedisTemplate redisTemplate;

    /**
     * Generates a short-lived, one-time-use authorization code.
     *
     * @param userId the user's UUID to associate with the code
     * @return the generated code string
     */
    public String generateCode(UUID userId) {
        String code = UUID.randomUUID().toString();
        String key = CODE_PREFIX + code;
        redisTemplate.opsForValue().set(key, userId.toString(), CODE_TTL);
        log.debug("Generated auth code for user={}, TTL={}s", userId, CODE_TTL.toSeconds());
        return code;
    }

    /**
     * Exchanges an authorization code for the associated user ID.
     * The code is consumed (deleted) after successful exchange, ensuring one-time use.
     *
     * @param code the authorization code
     * @return the associated user ID, or null if the code is invalid or expired
     */
    public UUID exchangeCode(String code) {
        String key = CODE_PREFIX + code;
        String userId = redisTemplate.opsForValue().getAndDelete(key);
        if (userId == null) {
            log.warn("Invalid or expired auth code attempted");
            return null;
        }
        log.debug("Exchanged auth code for user={}", userId);
        return UUID.fromString(userId);
    }
}
