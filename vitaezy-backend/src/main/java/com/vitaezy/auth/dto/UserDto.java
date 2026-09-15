package com.vitaezy.auth.dto;

import com.vitaezy.auth.entity.AuthProvider;
import com.vitaezy.auth.entity.Role;
import com.vitaezy.auth.entity.User;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Data Transfer Object for User.
 */
public record UserDto(
        UUID id,
        String email,
        String name,
        String avatarUrl,
        AuthProvider provider,
        Role role,
        LocalDateTime createdAt
) {
    /**
     * Factory method to create a UserDto from a User entity.
     *
     * @param user the User entity
     * @return a mapped UserDto
     */
    public static UserDto from(User user) {
        if (user == null) {
            return null;
        }
        return new UserDto(
                user.getId(),
                user.getEmail(),
                user.getName(),
                user.getAvatarUrl(),
                user.getProvider(),
                user.getRole(),
                user.getCreatedAt()
        );
    }
}
