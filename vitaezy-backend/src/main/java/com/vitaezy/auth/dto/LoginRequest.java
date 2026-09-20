package com.vitaezy.auth.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * DTO for credentials-based login (e.g. administrator).
 */
public record LoginRequest(
        @NotBlank(message = "Username or email is required")
        String username,

        @NotBlank(message = "Password is required")
        String password
) {
}
