package com.vitaezy.auth.service;

import com.vitaezy.auth.dto.AdminAuditLogDto;
import com.vitaezy.auth.dto.AdminStatsDto;
import com.vitaezy.auth.dto.AdminUserDto;
import com.vitaezy.auth.entity.AdminAuditLog;
import com.vitaezy.auth.entity.Role;
import com.vitaezy.auth.entity.User;
import com.vitaezy.auth.repository.AdminAuditLogRepository;
import com.vitaezy.auth.repository.UserRepository;
import com.vitaezy.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service for admin user management operations.
 * Provides CRUD, search, role management, aggregate statistics,
 * and immutable audit trail persistence.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AdminUserService {

    private final UserRepository userRepository;
    private final TokenRevocationService tokenRevocationService;
    private final AdminAuditLogRepository adminAuditLogRepository;

    /**
     * Searches users with optional keyword, role, and enabled status filters, with pagination.
     *
     * @param keyword  optional search keyword for name or email
     * @param role     optional role filter
     * @param enabled  optional account enabled status filter
     * @param pageable pagination parameters
     * @return page of AdminUserDto
     */
    @Transactional(readOnly = true)
    public Page<AdminUserDto> searchUsers(String keyword, Role role, Boolean enabled, Pageable pageable) {
        return userRepository.searchUsers(keyword, role, enabled, pageable)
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
     * Changes a user's role and records an immutable audit log.
     * Enforces the rule that an admin cannot demote themselves.
     *
     * @param userId     the target user ID
     * @param newRole    the new role to assign
     * @param adminId    the ID of the admin performing the action
     * @param adminEmail the email of the admin performing the action
     * @param ipAddress  the client IP address
     * @return updated AdminUserDto
     * @throws IllegalArgumentException if admin tries to demote themselves
     * @throws ResourceNotFoundException if user not found
     */
    @Transactional
    public AdminUserDto changeUserRole(UUID userId, Role newRole, UUID adminId, String adminEmail, String ipAddress) {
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

        // Record persistent audit log for compliance
        adminAuditLogRepository.save(AdminAuditLog.builder()
                .adminId(adminId)
                .adminEmail(adminEmail != null ? adminEmail : "system")
                .targetUserId(userId)
                .action("ROLE_CHANGE")
                .details(String.format("Changed role of %s from %s to %s", user.getEmail(), oldRole, newRole))
                .ipAddress(ipAddress)
                .build());

        log.info("Admin {} ({}) changed role of user {} from {} to {}. IP: {}",
                adminId, adminEmail, userId, oldRole, newRole, ipAddress);
        return AdminUserDto.from(savedUser);
    }

    /**
     * Changes a user's enabled/disabled status and records an immutable audit log.
     *
     * @param userId     the target user ID
     * @param enabled    the new enabled status
     * @param adminId    the ID of the admin performing the action
     * @param adminEmail the email of the admin performing the action
     * @param ipAddress  the client IP address
     * @return updated AdminUserDto
     * @throws IllegalArgumentException if admin tries to disable themselves
     * @throws ResourceNotFoundException if user not found
     */
    @Transactional
    public AdminUserDto changeUserStatus(UUID userId, boolean enabled, UUID adminId, String adminEmail, String ipAddress) {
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

        // Record persistent audit log for compliance
        adminAuditLogRepository.save(AdminAuditLog.builder()
                .adminId(adminId)
                .adminEmail(adminEmail != null ? adminEmail : "system")
                .targetUserId(userId)
                .action("STATUS_CHANGE")
                .details(String.format("%s account of %s", enabled ? "Enabled" : "Disabled (Suspended)", user.getEmail()))
                .ipAddress(ipAddress)
                .build());

        log.info("Admin {} ({}) {} user {}. IP: {}",
                adminId, adminEmail, enabled ? "enabled" : "disabled", userId, ipAddress);
        return AdminUserDto.from(savedUser);
    }

    /**
     * Soft-deletes a user by disabling their account and records an immutable audit log.
     *
     * @param userId     the target user ID
     * @param adminId    the ID of the admin performing the action
     * @param adminEmail the email of the admin performing the action
     * @param ipAddress  the client IP address
     * @throws IllegalArgumentException if admin tries to delete themselves
     * @throws ResourceNotFoundException if user not found
     */
    @Transactional
    public void deleteUser(UUID userId, UUID adminId, String adminEmail, String ipAddress) {
        if (userId.equals(adminId)) {
            throw new IllegalArgumentException("Admin cannot delete their own account.");
        }

        User user = findUserOrThrow(userId);
        user.setEnabled(false);
        userRepository.save(user);

        tokenRevocationService.revokeAllUserTokens(userId);

        // Record persistent audit log
        adminAuditLogRepository.save(AdminAuditLog.builder()
                .adminId(adminId)
                .adminEmail(adminEmail != null ? adminEmail : "system")
                .targetUserId(userId)
                .action("ACCOUNT_DELETE")
                .details(String.format("Soft-deleted user account %s", user.getEmail()))
                .ipAddress(ipAddress)
                .build());

        log.info("Admin {} ({}) soft-deleted user {} ({}). IP: {}",
                adminId, adminEmail, userId, user.getEmail(), ipAddress);
    }

    /**
     * Retrieves recent audit logs for a specific target user.
     *
     * @param targetUserId the target user ID
     * @return list of AdminAuditLogDto
     */
    @Transactional(readOnly = true)
    public List<AdminAuditLogDto> getUserAuditLogs(UUID targetUserId) {
        return adminAuditLogRepository.findTop20ByTargetUserIdOrderByCreatedAtDesc(targetUserId)
                .stream()
                .map(AdminAuditLogDto::from)
                .toList();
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
