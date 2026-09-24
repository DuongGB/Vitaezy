package com.vitaezy.auth.config;

import com.vitaezy.auth.service.AuthCodeService;
import com.vitaezy.auth.service.JwtTokenProvider;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;

/**
 * Handles successful OAuth2 authentications.
 * Instead of putting the JWT token directly in the redirect URL (insecure),
 * generates a short-lived, one-time-use authorization code that the frontend
 * exchanges for tokens via a secure POST request.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final AuthCodeService authCodeService;
    private final AppProperties appProperties;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException, ServletException {
        String targetUrl = determineTargetUrl(request, response, authentication);

        if (response.isCommitted()) {
            log.debug("Response has already been committed. Unable to redirect to " + targetUrl);
            return;
        }

        clearAuthenticationAttributes(request);
        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }

    @Override
    protected String determineTargetUrl(HttpServletRequest request, HttpServletResponse response, Authentication authentication) {
        if (!(authentication.getPrincipal() instanceof UserPrincipal userPrincipal)) {
            throw new IllegalStateException("Authentication principal is not UserPrincipal: "
                    + (authentication.getPrincipal() != null ? authentication.getPrincipal().getClass().getName() : "null"));
        }

        // Generate a short-lived auth code instead of a JWT token
        String authCode = authCodeService.generateCode(userPrincipal.getId());

        String frontendUrl = "http://localhost:5173"; // fallback
        if (appProperties.cors() != null && appProperties.cors().allowedOrigins() != null && !appProperties.cors().allowedOrigins().isEmpty()) {
            frontendUrl = appProperties.cors().allowedOrigins().get(0);
        }

        return UriComponentsBuilder.fromUriString(frontendUrl + "/auth/callback")
                .queryParam("code", authCode)
                .build().toUriString();
    }
}
