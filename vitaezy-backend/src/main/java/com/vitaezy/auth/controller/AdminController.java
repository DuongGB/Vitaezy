package com.vitaezy.auth.controller;

import com.vitaezy.auth.config.UserPrincipal;
import com.vitaezy.auth.dto.AdminStatsDto;
import com.vitaezy.auth.dto.AdminUserDto;
import com.vitaezy.auth.dto.ChangeRoleRequest;
import com.vitaezy.auth.dto.ChangeStatusRequest;
import com.vitaezy.auth.entity.Role;
import com.vitaezy.auth.service.AdminUserService;
import com.vitaezy.common.dto.ApiResponse;
import com.vitaezy.common.dto.PageResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * REST controller for admin user management.
 * All endpoints require ADMIN role authorization.
 */
@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminUserService adminUserService;

    /**
     * Lists all users with optional search and role filter, paginated.
     *
     * @param keyword  optional search term for name or email
     * @param role     optional role filter (USER, ADMIN)
     * @param page     page number (0-based, default 0)
     * @param size     page size (default 20, max 100)
     * @param sortBy   field to sort by (default "createdAt")
     * @param sortDir  sort direction: "asc" or "desc" (default "desc")
     * @return paginated list of AdminUserDto
     */
    @GetMapping("/users")
    public ResponseEntity<PageResponse<AdminUserDto>> listUsers(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Role role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {

        // Cap page size to prevent abuse
        size = Math.min(size, 100);

        Sort sort = sortDir.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<AdminUserDto> users = adminUserService.searchUsers(keyword, role, pageable);
        return ResponseEntity.ok(PageResponse.from(users));
    }

    /**
     * Gets detailed information for a specific user.
     *
     * @param id the user ID
     * @return AdminUserDto with full details
     */
    @GetMapping("/users/{id}")
    public ResponseEntity<AdminUserDto> getUserDetail(@PathVariable UUID id) {
        AdminUserDto user = adminUserService.getUserDetail(id);
        return ResponseEntity.ok(user);
    }

    /**
     * Changes a user's role (e.g., promote to ADMIN or demote to USER).
     * Admin cannot demote themselves.
     *
     * @param id            the target user ID
     * @param request       the role change request
     * @param userPrincipal the authenticated admin principal
     * @return updated AdminUserDto
     */
    @PatchMapping("/users/{id}/role")
    public ResponseEntity<AdminUserDto> changeUserRole(
            @PathVariable UUID id,
            @Valid @RequestBody ChangeRoleRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        AdminUserDto updated = adminUserService.changeUserRole(id, request.role(), userPrincipal.getId());
        return ResponseEntity.ok(updated);
    }

    /**
     * Enables or disables a user account.
     * Admin cannot disable their own account.
     *
     * @param id            the target user ID
     * @param request       the status change request
     * @param userPrincipal the authenticated admin principal
     * @return updated AdminUserDto
     */
    @PatchMapping("/users/{id}/status")
    public ResponseEntity<AdminUserDto> changeUserStatus(
            @PathVariable UUID id,
            @Valid @RequestBody ChangeStatusRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        AdminUserDto updated = adminUserService.changeUserStatus(id, request.enabled(), userPrincipal.getId());
        return ResponseEntity.ok(updated);
    }

    /**
     * Soft-deletes a user (disables their account).
     * Admin cannot delete their own account.
     *
     * @param id            the target user ID
     * @param userPrincipal the authenticated admin principal
     * @return success response
     */
    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        adminUserService.deleteUser(id, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("User disabled successfully", null));
    }

    /**
     * Gets aggregate statistics for the admin dashboard.
     *
     * @return AdminStatsDto with user counts by role and status
     */
    @GetMapping("/stats")
    public ResponseEntity<AdminStatsDto> getStats() {
        AdminStatsDto stats = adminUserService.getStats();
        return ResponseEntity.ok(stats);
    }
}
