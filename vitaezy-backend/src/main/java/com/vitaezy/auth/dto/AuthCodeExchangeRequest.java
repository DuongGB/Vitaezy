package com.vitaezy.auth.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Request body for exchanging an OAuth2 auth code for tokens.
 *
 * @param code the short-lived authorization code
 */
public record AuthCodeExchangeRequest(
        @NotBlank(message = "Authorization code is required")
        String code
) {
}
