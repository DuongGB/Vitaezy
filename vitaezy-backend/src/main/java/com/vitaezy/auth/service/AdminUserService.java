package com.vitaezy.auth.service;

import com.vitaezy.auth.dto.AdminStatsDto;
import com.vitaezy.auth.dto.AdminUserDto;
import com.vitaezy.auth.entity.Role;
import com.vitaezy.auth.entity.User;
import com.vitaezy.auth.repository.UserRepository;
import com.vitaezy.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Service for admin user management operations.
 * Provides CRUD, search, role management, and aggregate statistics.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AdminUserService {

    private final UserRepository userRepository;
    private final TokenRevocationService tokenRevocationService;

    /**
     * Searches users with optional keyword and role filters, with pagination.
     *
     * @param keyword  optional search keyword for name or email
     * @param role     optional role filter
     * @param pageable pagination parameters
     * @return page of AdminUserDto
     */
    @Transactional(readOnly = true)
    public Page<AdminUserDto> searchUsers(String keyword, Role role, Pageable pageable) {
        return userRepository.searchUsers(keyword, role, pageable)
                .map(AdminUserDto::from);
    }

    /**
     * Gets detailed user information by ID.
     *
     * @param userId the user ID
     * @return AdminUserDto with full user details
     * @throws ResourceNotFoundException if user not found
     */
    @Transactional(readOnly = true)
    public AdminUserDto getUserDetail(UUID userId) {
        User user = findUserOrThrow(userId);
        return AdminUserDto.from(user);
    }

    /**
     * Changes a user's role.
     * Enforces the rule that an admin cannot demote themselves.
     *
     * @param userId  the target user ID
     * @param newRole the new role to assign
     * @param adminId the ID of the admin performing the action
     * @return updated AdminUserDto
     * @throws IllegalArgumentException if admin tries to demote themselves
     * @throws ResourceNotFoundException if user not found
     */
    @Transactional
    public AdminUserDto changeUserRole(UUID userId, Role newRole, UUID adminId) {
        if (userId.equals(adminId) && newRole != Role.ADMIN) {
            throw new IllegalArgumentException("Admin cannot demote themselves. " +
                    "Ask another admin to change your role.");
        }

        User user = findUserOrThrow(userId);
        Role oldRole = user.getRole();
        user.setRole(newRole);
        User savedUser = userRepository.save(user);

        // Revoke all active sessions so the user must re-authenticate with the updated role
        tokenRevocationService.revokeAllUserTokens(userId);

        log.info("Admin {} changed role of user {} from {} to {}. Revoked all active tokens.", adminId, userId, oldRole, newRole);
        return AdminUserDto.from(savedUser);
    }

    /**
     * Changes a user's enabled/disabled status (soft delete).
     *
     * @param userId  the target user ID
     * @param enabled the new enabled status
     * @param adminId the ID of the admin performing the action
     * @return updated AdminUserDto
     * @throws IllegalArgumentException if admin tries to disable themselves
     * @throws ResourceNotFoundException if user not found
     */
    @Transactional
    public AdminUserDto changeUserStatus(UUID userId, boolean enabled, UUID adminId) {
        if (userId.equals(adminId) && !enabled) {
            throw new IllegalArgumentException("Admin cannot disable their own account.");
        }

        User user = findUserOrThrow(userId);
        user.setEnabled(enabled);
        User savedUser = userRepository.save(user);

        if (!enabled) {
            // Revoke all active sessions immediately when account is disabled
            tokenRevocationService.revokeAllUserTokens(userId);
        }

        log.info("Admin {} {} user {}. Revoked tokens if disabled.", adminId, enabled ? "enabled" : "disabled", userId);
        return AdminUserDto.from(savedUser);
    }

    /**
     * Soft-deletes a user by disabling their account.
     *
     * @param userId  the target user ID
     * @param adminId the ID of the admin performing the action
     * @throws IllegalArgumentException if admin tries to delete themselves
     * @throws ResourceNotFoundException if user not found
     */
    @Transactional
    public void deleteUser(UUID userId, UUID adminId) {
        if (userId.equals(adminId)) {
            throw new IllegalArgumentException("Admin cannot delete their own account.");
        }

        User user = findUserOrThrow(userId);
        user.setEnabled(false);
        userRepository.save(user);

        tokenRevocationService.revokeAllUserTokens(userId);

        log.info("Admin {} soft-deleted user {} ({}). Revoked all active tokens.", adminId, userId, user.getEmail());
    }

    /**
     * Gets aggregate statistics for the admin dashboard.
     *
     * @return AdminStatsDto with user counts
     */
    @Transactional(readOnly = true)
    public AdminStatsDto getStats() {
        long totalUsers = userRepository.count();
        long activeUsers = userRepository.countByEnabled(true);
        long disabledUsers = userRepository.countByEnabled(false);
        long adminCount = userRepository.countByRole(Role.ADMIN);
        long userCount = userRepository.countByRole(Role.USER);

        return new AdminStatsDto(totalUsers, activeUsers, disabledUsers, adminCount, userCount);
    }

    /**
     * Finds a user by ID or throws ResourceNotFoundException.
     */
    private User findUserOrThrow(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }
}
