package com.vitaezy.auth.config;

import com.vitaezy.auth.entity.Role;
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
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtTokenProvider tokenProvider;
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

        // Extract role from authorities to embed in JWT
        Role role = userPrincipal.getAuthorities().stream()
                .map(Object::toString)
                .filter(a -> a.equals("ROLE_ADMIN"))
                .findFirst()
                .map(a -> Role.ADMIN)
                .orElse(Role.USER);

        String token = tokenProvider.generateToken(userPrincipal.getId(), userPrincipal.getUsername(), role);

        String frontendUrl = "http://localhost:5173"; // fallback
        if (appProperties.cors() != null && appProperties.cors().allowedOrigins() != null && !appProperties.cors().allowedOrigins().isEmpty()) {
            frontendUrl = appProperties.cors().allowedOrigins().get(0);
        }

        return UriComponentsBuilder.fromUriString(frontendUrl + "/auth/callback")
                .queryParam("token", token)
                .build().toUriString();
    }
}
