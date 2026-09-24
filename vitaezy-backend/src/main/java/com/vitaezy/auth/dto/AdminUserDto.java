package com.vitaezy.auth.dto;

import com.vitaezy.auth.entity.AuthProvider;
import com.vitaezy.auth.entity.Role;
import com.vitaezy.auth.entity.User;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Detailed DTO for admin user management views.
 * Includes all user fields relevant for administration.
 */
public record AdminUserDto(
        UUID id,
        String email,
        String name,
        String avatarUrl,
        AuthProvider provider,
        Role role,
        boolean enabled,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    /**
     * Factory method to create an AdminUserDto from a User entity.
     *
     * @param user the User entity
     * @return a mapped AdminUserDto
     */
    public static AdminUserDto from(User user) {
        return new AdminUserDto(
                user.getId(),
                user.getEmail(),
                user.getName(),
                user.getAvatarUrl(),
                user.getProvider(),
                user.getRole(),
                user.isEnabled(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
