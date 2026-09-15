package com.vitaezy.auth.service;

import com.vitaezy.auth.dto.UserDto;
import com.vitaezy.auth.entity.AuthProvider;
import com.vitaezy.auth.entity.Role;
import com.vitaezy.auth.entity.User;
import com.vitaezy.auth.repository.UserRepository;
import com.vitaezy.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

/**
 * Service for managing users.
 */
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    /**
     * Gets the current user by ID and maps to DTO.
     *
     * @param userId the user ID
     * @return mapped UserDto
     */
    @Transactional(readOnly = true)
    public UserDto getCurrentUser(UUID userId) {
        User user = getUserById(userId);
        return UserDto.from(user);
    }

    /**
     * Finds a user by ID or throws an exception.
     *
     * @param userId the user ID
     * @return the User entity
     * @throws ResourceNotFoundException if user not found
     */
    @Transactional(readOnly = true)
    public User getUserById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }

    /**
     * Finds a user by their auth provider and provider ID.
     *
     * @param provider   the auth provider
     * @param providerId the provider ID
     * @return optional User
     */
    @Transactional(readOnly = true)
    public Optional<User> findByProviderAndProviderId(AuthProvider provider, String providerId) {
        return userRepository.findByProviderAndProviderId(provider, providerId);
    }

    /**
     * Creates a new user with the specified role.
     *
     * @param email      the email
     * @param name       the name
     * @param avatarUrl  the avatar URL
     * @param provider   the auth provider
     * @param providerId the provider ID
     * @param role       the user role
     * @return the created User
     */
    @Transactional
    public User createUser(String email, String name, String avatarUrl, AuthProvider provider, String providerId, Role role) {
        User user = new User();
        user.setEmail(email);
        user.setName(name);
        user.setAvatarUrl(avatarUrl);
        user.setProvider(provider);
        user.setProviderId(providerId);
        user.setRole(role);
        return userRepository.save(user);
    }

    /**
     * Creates a new user with default USER role (backward compatibility).
     *
     * @param email      the email
     * @param name       the name
     * @param avatarUrl  the avatar URL
     * @param provider   the auth provider
     * @param providerId the provider ID
     * @return the created User
     */
    @Transactional
    public User createUser(String email, String name, String avatarUrl, AuthProvider provider, String providerId) {
        return createUser(email, name, avatarUrl, provider, providerId, Role.USER);
    }

    /**
     * Updates an existing user.
     *
     * @param user      the user entity to update
     * @param name      the new name
     * @param avatarUrl the new avatar URL
     * @return the updated User
     */
    @Transactional
    public User updateUser(User user, String name, String avatarUrl) {
        user.setName(name);
        user.setAvatarUrl(avatarUrl);
        return userRepository.save(user);
    }
}
