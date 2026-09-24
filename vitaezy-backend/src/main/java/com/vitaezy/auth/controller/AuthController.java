package com.vitaezy.auth.controller;

import com.vitaezy.auth.config.JwtProperties;
import com.vitaezy.auth.config.UserPrincipal;
import com.vitaezy.auth.dto.AuthCodeExchangeRequest;
import com.vitaezy.auth.dto.AuthTokenResponse;
import com.vitaezy.auth.dto.RefreshTokenData;
import com.vitaezy.auth.dto.UserDto;
import com.vitaezy.auth.entity.Role;
import com.vitaezy.auth.entity.User;
import com.vitaezy.auth.service.AuthCodeService;
import com.vitaezy.auth.service.JwtTokenProvider;
import com.vitaezy.auth.service.TokenRevocationService;
import com.vitaezy.auth.service.UserService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

/**
 * Controller for authentication operations including OAuth2 code exchange,
 * token refresh with rotation, and secure logout with token revocation.
 */
import com.vitaezy.auth.dto.LoginRequest;
import com.vitaezy.auth.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;

@Slf4j
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private static final String REFRESH_TOKEN_COOKIE = "vitaezy_refresh_token";

    private final UserService userService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final TokenRevocationService tokenRevocationService;
    private final AuthCodeService authCodeService;
    private final JwtProperties jwtProperties;

    /**
     * Gets the currently authenticated user's profile.
     *
     * @param userPrincipal the authenticated user principal
     * @return UserDto containing user details
     */
    @GetMapping("/me")
    public ResponseEntity<UserDto> getCurrentUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        UserDto userDto = userService.getCurrentUser(userPrincipal.getId());
        return ResponseEntity.ok(userDto);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthTokenResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse httpResponse) {

        User user = userRepository.findByEmailOrProviderId(request.username().trim())
                .orElseThrow(() -> new org.springframework.security.authentication.BadCredentialsException("Tên đăng nhập hoặc mật khẩu không chính xác"));

        if (!user.isEnabled()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        if (user.getPassword() == null || !passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new org.springframework.security.authentication.BadCredentialsException("Tên đăng nhập hoặc mật khẩu không chính xác");
        }

        return issueTokenPair(user, httpResponse);
    }

    /**
     * Exchanges a short-lived OAuth2 authorization code for an access token
     * and sets a refresh token as an HttpOnly secure cookie.
     *
     * @param request     the exchange request containing the auth code
     * @param httpResponse the HTTP response for setting the refresh token cookie
     * @return the access token response
     */
    @PostMapping("/exchange")
    public ResponseEntity<AuthTokenResponse> exchangeCode(
            @Valid @RequestBody AuthCodeExchangeRequest request,
            HttpServletResponse httpResponse) {

        UUID userId = authCodeService.exchangeCode(request.code());
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserById(userId);
        if (!user.isEnabled()) {
            log.warn("Exchange code rejected: User {} is disabled", userId);
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return issueTokenPair(user, httpResponse);
    }

    /**
     * Refreshes the access token using the refresh token from the HttpOnly cookie.
     * Implements refresh token rotation: the old refresh token is revoked and a new one is issued.
     * If a previously-rotated token is reused, the entire token family is revoked (theft detection).
     *
     * @param httpRequest  the HTTP request containing the refresh token cookie
     * @param httpResponse the HTTP response for setting the new refresh token cookie
     * @return the new access token response
     */
    @PostMapping("/refresh")
    public ResponseEntity<AuthTokenResponse> refreshToken(
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        String refreshToken = extractRefreshTokenFromCookie(httpRequest);
        if (refreshToken == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        // Validate JWT structure and signature
        if (!tokenProvider.validateRefreshToken(refreshToken)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String jti = tokenProvider.getJtiFromToken(refreshToken);

        // THEFT DETECTION: if this token was already rotated, revoke the entire family
        if (tokenRevocationService.isRefreshTokenAlreadyUsed(jti)) {
            String familyId = tokenRevocationService.getFamilyIdFromRefreshToken(jti);
            if (familyId != null) {
                tokenRevocationService.revokeTokenFamily(familyId);
                log.warn("Refresh token reuse detected! Revoked entire family={}", familyId);
            }
            clearRefreshTokenCookie(httpResponse);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        // Check if token is valid in Redis
        if (!tokenRevocationService.isRefreshTokenValid(jti)) {
            clearRefreshTokenCookie(httpResponse);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        // Mark old refresh token as used (revoked but kept for theft detection)
        String familyId = tokenRevocationService.getFamilyIdFromRefreshToken(jti);
        tokenRevocationService.revokeRefreshToken(jti);

        // Issue new token pair with the same family
        UUID userId = tokenProvider.getUserIdFromToken(refreshToken);
        User user = userService.getUserById(userId);

        if (!user.isEnabled()) {
            log.warn("Refresh token rejected: User {} is disabled", userId);
            tokenRevocationService.revokeAllUserTokens(userId);
            clearRefreshTokenCookie(httpResponse);
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return issueTokenPairWithFamily(user, familyId, httpResponse);
    }

    /**
     * Logs out the current user by blacklisting the access token and revoking
     * the refresh token family. Clears the refresh token cookie.
     *
     * @param httpRequest  the HTTP request containing the access token and refresh cookie
     * @param httpResponse the HTTP response for clearing the cookie
     * @return success response
     */
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        // Blacklist the current access token
        String accessToken = extractAccessTokenFromHeader(httpRequest);
        if (accessToken != null && tokenProvider.validateToken(accessToken)) {
            String jti = tokenProvider.getJtiFromToken(accessToken);
            Date expiration = tokenProvider.getExpirationFromToken(accessToken);
            Duration remaining = Duration.between(Instant.now(), expiration.toInstant());
            tokenRevocationService.blacklistAccessToken(jti, remaining);
        }

        // Revoke the refresh token family
        String refreshToken = extractRefreshTokenFromCookie(httpRequest);
        if (refreshToken != null && tokenProvider.validateToken(refreshToken)) {
            String jti = tokenProvider.getJtiFromToken(refreshToken);
            String familyId = tokenRevocationService.getFamilyIdFromRefreshToken(jti);
            if (familyId != null) {
                tokenRevocationService.revokeTokenFamily(familyId);
            }
        }

        clearRefreshTokenCookie(httpResponse);
        return ResponseEntity.ok().build();
    }

    /**
     * Logs out the user from all devices by revoking all their token families.
     *
     * @param userPrincipal the authenticated user principal
     * @param httpRequest   the HTTP request
     * @param httpResponse  the HTTP response for clearing the cookie
     * @return success response
     */
    @PostMapping("/logout-all")
    public ResponseEntity<Void> logoutAll(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        // Blacklist current access token
        String accessToken = extractAccessTokenFromHeader(httpRequest);
        if (accessToken != null && tokenProvider.validateToken(accessToken)) {
            String jti = tokenProvider.getJtiFromToken(accessToken);
            Date expiration = tokenProvider.getExpirationFromToken(accessToken);
            Duration remaining = Duration.between(Instant.now(), expiration.toInstant());
            tokenRevocationService.blacklistAccessToken(jti, remaining);
        }

        // Revoke all user's token families
        tokenRevocationService.revokeAllUserTokens(userPrincipal.getId());

        clearRefreshTokenCookie(httpResponse);
        return ResponseEntity.ok().build();
    }

    // ===================
    // Helper Methods
    // ===================

    /**
     * Issues a new access + refresh token pair with a NEW family (initial login).
     */
    private ResponseEntity<AuthTokenResponse> issueTokenPair(User user, HttpServletResponse response) {
        String newFamilyId = UUID.randomUUID().toString();
        return issueTokenPairWithFamily(user, newFamilyId, response);
    }

    /**
     * Issues a new access + refresh token pair with an EXISTING family (rotation).
     */
    private ResponseEntity<AuthTokenResponse> issueTokenPairWithFamily(User user, String familyId, HttpServletResponse response) {
        Role role = user.getRole();

        // Generate access token
        String accessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), role);

        // Generate refresh token
        String refreshToken = tokenProvider.generateRefreshToken(user.getId(), user.getEmail(), role);
        String refreshJti = tokenProvider.getJtiFromToken(refreshToken);

        // Store refresh token metadata in Redis
        Duration refreshTtl = Duration.ofMillis(jwtProperties.refreshTokenExpiration());
        RefreshTokenData refreshData = new RefreshTokenData(
                refreshJti,
                user.getId(),
                familyId,
                Instant.now(),
                Instant.now().plus(refreshTtl)
        );
        tokenRevocationService.storeRefreshToken(refreshData, refreshTtl);

        // Set refresh token as HttpOnly Secure cookie
        setRefreshTokenCookie(response, refreshToken, (int) refreshTtl.toSeconds());

        return ResponseEntity.ok(new AuthTokenResponse(accessToken, jwtProperties.accessTokenExpiration()));
    }

    /**
     * Sets the refresh token as an HttpOnly, Secure, SameSite=Lax cookie.
     */
    private void setRefreshTokenCookie(HttpServletResponse response, String refreshToken, int maxAgeSeconds) {
        Cookie cookie = new Cookie(REFRESH_TOKEN_COOKIE, refreshToken);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/api/v1/auth");
        cookie.setMaxAge(maxAgeSeconds);
        cookie.setAttribute("SameSite", "Lax");
        response.addCookie(cookie);
    }

    /**
     * Clears the refresh token cookie.
     */
    private void clearRefreshTokenCookie(HttpServletResponse response) {
        Cookie cookie = new Cookie(REFRESH_TOKEN_COOKIE, "");
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/api/v1/auth");
        cookie.setMaxAge(0);
        cookie.setAttribute("SameSite", "Lax");
        response.addCookie(cookie);
    }

    /**
     * Extracts the refresh token from the HttpOnly cookie.
     */
    private String extractRefreshTokenFromCookie(HttpServletRequest request) {
        if (request.getCookies() == null) {
            return null;
        }
        for (Cookie cookie : request.getCookies()) {
            if (REFRESH_TOKEN_COOKIE.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }

    /**
     * Extracts the access token from the Authorization header.
     */
    private String extractAccessTokenFromHeader(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}
