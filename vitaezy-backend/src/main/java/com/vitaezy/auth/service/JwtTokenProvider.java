package com.vitaezy.auth.service;

import com.vitaezy.auth.config.JwtProperties;
import com.vitaezy.auth.entity.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

/**
 * Provider for generating and validating JWT tokens.
 * Embeds user role as a claim for stateless authorization.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtTokenProvider {

    private final JwtProperties jwtProperties;

    private SecretKey getSigningKey() {
        byte[] keyBytes = jwtProperties.secret().getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    /**
     * Generates a JWT token for the specified user, including their role as a claim.
     *
     * @param userId the user's UUID
     * @param email  the user's email
     * @param role   the user's role
     * @return the generated JWT string
     */
    public String generateToken(UUID userId, String email, Role role) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtProperties.expiration());

        return Jwts.builder()
                .subject(userId.toString())
                .claim("email", email)
                .claim("role", role.name())
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    /**
     * Overloaded method for backward compatibility.
     * Defaults to USER role when role is not specified.
     *
     * @param userId the user's UUID
     * @param email  the user's email
     * @return the generated JWT string
     */
    public String generateToken(UUID userId, String email) {
        return generateToken(userId, email, Role.USER);
    }

    /**
     * Extracts the user ID from the JWT token.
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
        return claims.get("email", String.class);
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
        String roleName = claims.get("role", String.class);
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
     * Validates a JWT token.
     *
     * @param token the JWT token
     * @return true if valid, false otherwise
     */
    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith(getSigningKey())
                    .build()
                    .parseSignedClaims(token);
            return true;
        } catch (MalformedJwtException ex) {
            log.error("Invalid JWT token");
        } catch (ExpiredJwtException ex) {
            log.error("Expired JWT token");
        } catch (UnsupportedJwtException ex) {
            log.error("Unsupported JWT token");
        } catch (IllegalArgumentException ex) {
            log.error("JWT claims string is empty.");
        }
        return false;
    }

    /**
     * Parses the claims from a JWT token.
     *
     * @param token the JWT token
     * @return the parsed Claims
     */
    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
