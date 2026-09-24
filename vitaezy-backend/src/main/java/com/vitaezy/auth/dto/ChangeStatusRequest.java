package com.vitaezy.auth.dto;

import jakarta.validation.constraints.NotNull;

/**
 * Request DTO for changing a user's enabled/disabled status.
 */
public record ChangeStatusRequest(
        @NotNull(message = "Enabled must not be null")
        Boolean enabled
) {}
