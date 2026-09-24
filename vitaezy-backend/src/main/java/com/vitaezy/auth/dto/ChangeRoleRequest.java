package com.vitaezy.auth.dto;

import com.vitaezy.auth.entity.Role;
import jakarta.validation.constraints.NotNull;

/**
 * Request DTO for changing a user's role.
 */
public record ChangeRoleRequest(
        @NotNull(message = "Role must not be null")
        Role role
) {}
