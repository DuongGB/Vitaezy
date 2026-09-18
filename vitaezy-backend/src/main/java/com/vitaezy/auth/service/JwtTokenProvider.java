package com.vitaezy.auth.service;

import com.vitaezy.auth.config.JwtProperties;
import com.vitaezy.auth.entity.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

/**
 * Provider for generating and validating JWT tokens.
 * Supports dual-token architecture: short-lived access tokens and long-lived refresh tokens.
 * All tokens include jti, iss, and aud claims for security hardening.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtTokenProvider {

    private static final String CLAIM_EMAIL = "email";
    private static final String CLAIM_ROLE = "role";
    private static final String CLAIM_TOKEN_TYPE = "type";
    private static final String TOKEN_TYPE_ACCESS = "access";
    private static final String TOKEN_TYPE_REFRESH = "refresh";
    private static final String AUDIENCE = "vitaezy-api";

    private final JwtProperties jwtProperties;
    private SecretKey signingKey;

    /**
     * Initializes and caches the signing key on startup to avoid
     * creating a new SecretKey object on every request.
     */
    @PostConstruct
    void initSigningKey() {
        byte[] keyBytes = jwtProperties.secret().getBytes(StandardCharsets.UTF_8);
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
    }

    /**
     * Generates a short-lived access token (default 15 minutes).
     *
     * @param userId the user's UUID
     * @param email  the user's email
     * @param role   the user's role
     * @return the generated JWT access token string
     */
    public String generateAccessToken(UUID userId, String email, Role role) {
        return buildToken(userId, email, role, TOKEN_TYPE_ACCESS, jwtProperties.accessTokenExpiration());
    }

    /**
     * Generates a long-lived refresh token (default 7 days).
     * The jti is used as the unique identifier stored in Redis.
     *
     * @param userId the user's UUID
     * @param email  the user's email
     * @param role   the user's role
     * @return the generated JWT refresh token string
     */
    public String generateRefreshToken(UUID userId, String email, Role role) {
        return buildToken(userId, email, role, TOKEN_TYPE_REFRESH, jwtProperties.refreshTokenExpiration());
    }

    /**
     * Backward-compatible token generation. Generates an access token with USER role.
     *
     * @param userId the user's UUID
     * @param email  the user's email
     * @return the generated JWT access token string
     */
    public String generateAccessToken(UUID userId, String email) {
        return generateAccessToken(userId, email, Role.USER);
    }

    /**
     * Extracts the user ID (subject) from the JWT token.
     *
     * @param token the JWT token
     * @return the extracted UUID
     */
    public UUID getUserIdFromToken(String token) {
        Claims claims = parseClaims(token);
        return UUID.fromString(claims.getSubject());
    }

    /**
     * Extracts the email claim from the JWT token.
     *
     * @param token the JWT token
     * @return the extracted email
     */
    public String getEmailFromToken(String token) {
        Claims claims = parseClaims(token);
        return claims.get(CLAIM_EMAIL, String.class);
    }

    /**
     * Extracts the role from the JWT token.
     * Falls back to USER if the claim is missing (backward compatibility with old tokens).
     *
     * @param token the JWT token
     * @return the extracted Role
     */
    public Role getRoleFromToken(String token) {
        Claims claims = parseClaims(token);
        String roleName = claims.get(CLAIM_ROLE, String.class);
        if (roleName == null) {
            return Role.USER;
        }
        try {
            return Role.valueOf(roleName);
        } catch (IllegalArgumentException e) {
            log.warn("Unknown role '{}' in JWT token, falling back to USER", roleName);
            return Role.USER;
        }
    }

    /**
     * Extracts the unique token ID (jti) from the JWT token.
     * Used for token blacklisting and revocation.
     *
     * @param token the JWT token
     * @return the jti claim as a String
     */
    public String getJtiFromToken(String token) {
        Claims claims = parseClaims(token);
        return claims.getId();
    }

    /**
     * Extracts the expiration date from the JWT token.
     *
     * @param token the JWT token
     * @return the expiration Date
     */
    public Date getExpirationFromToken(String token) {
        Claims claims = parseClaims(token);
        return claims.getExpiration();
    }

    /**
     * Checks if the token is a refresh token by inspecting the "type" claim.
     *
     * @param token the JWT token
     * @return true if this is a refresh token
     */
    public boolean isRefreshToken(String token) {
        Claims claims = parseClaims(token);
        return TOKEN_TYPE_REFRESH.equals(claims.get(CLAIM_TOKEN_TYPE, String.class));
    }

    /**
     * Validates a JWT token's signature, expiration, and structure.
     * Does NOT check blacklist — that is the filter's responsibility.
     *
     * @param token the JWT token
     * @return true if valid, false otherwise
     */
    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith(signingKey)
                    .requireIssuer(jwtProperties.issuer())
                    .requireAudience(AUDIENCE)
                    .build()
                    .parseSignedClaims(token);
            return true;
        } catch (MalformedJwtException ex) {
            log.error("Invalid JWT token");
        } catch (ExpiredJwtException ex) {
            log.error("Expired JWT token");
        } catch (UnsupportedJwtException ex) {
            log.error("Unsupported JWT token");
        } catch (SignatureException ex) {
            log.error("Invalid JWT signature");
        } catch (IllegalArgumentException ex) {
            log.error("JWT claims string is empty.");
        }
        return false;
    }

    /**
     * Validates a token specifically for refresh purposes.
     * Checks signature, expiration, and that the token type is "refresh".
     *
     * @param token the JWT token
     * @return true if this is a valid refresh token
     */
    public boolean validateRefreshToken(String token) {
        return validateToken(token) && isRefreshToken(token);
    }

    /**
     * Builds a JWT token with all required claims.
     */
    private String buildToken(UUID userId, String email, Role role, String tokenType, long expirationMs) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expirationMs);
        String jti = UUID.randomUUID().toString();

        return Jwts.builder()
                .id(jti)
                .subject(userId.toString())
                .issuer(jwtProperties.issuer())
                .audience().add(AUDIENCE).and()
                .claim(CLAIM_EMAIL, email)
                .claim(CLAIM_ROLE, role.name())
                .claim(CLAIM_TOKEN_TYPE, tokenType)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(signingKey)
                .compact();
    }

    /**
     * Parses the claims from a JWT token.
     *
     * @param token the JWT token
     * @return the parsed Claims
     */
    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
