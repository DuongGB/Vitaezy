package com.vitaezy.auth.dto;

import com.vitaezy.auth.entity.AdminAuditLog;

import java.time.Instant;
import java.util.UUID;

/**
 * DTO representing an administrative audit log entry.
 */
public record AdminAuditLogDto(
        UUID id,
        UUID adminId,
        String adminEmail,
        UUID targetUserId,
        String action,
        String details,
        String ipAddress,
        Instant createdAt
) {
    public static AdminAuditLogDto from(AdminAuditLog log) {
        return new AdminAuditLogDto(
                log.getId(),
                log.getAdminId(),
                log.getAdminEmail(),
                log.getTargetUserId(),
                log.getAction(),
                log.getDetails(),
                log.getIpAddress(),
                log.getCreatedAt()
        );
    }
}
