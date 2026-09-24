package com.vitaezy.auth.dto;

/**
 * DTO containing aggregate statistics for admin dashboard.
 */
public record AdminStatsDto(
        long totalUsers,
        long activeUsers,
        long disabledUsers,
        long adminCount,
        long userCount
) {}
