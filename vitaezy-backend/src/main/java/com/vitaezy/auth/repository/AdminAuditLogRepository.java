package com.vitaezy.auth.repository;

import com.vitaezy.auth.entity.AdminAuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AdminAuditLogRepository extends JpaRepository<AdminAuditLog, UUID> {

    /**
     * Finds recent audit logs for a specific target user.
     */
    List<AdminAuditLog> findTop20ByTargetUserIdOrderByCreatedAtDesc(UUID targetUserId);

    /**
     * Finds paginated audit logs for a specific target user.
     */
    Page<AdminAuditLog> findByTargetUserId(UUID targetUserId, Pageable pageable);

    /**
     * Finds paginated audit logs initiated by a specific administrator.
     */
    Page<AdminAuditLog> findByAdminId(UUID adminId, Pageable pageable);
}
