import { apiClient } from '../../../shared/api/apiClient';
import { AdminAuditLog, AdminStats, AdminUser, ApiResponse, PageResponse } from '../../../types';

export interface GetUsersParams {
  keyword?: string;
  role?: 'USER' | 'ADMIN' | '';
  enabled?: boolean;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export const adminApi = {
  /**
   * Retrieves paginated list of users with search, role, and enabled status filters.
   */
  getUsers: async (
    params: GetUsersParams = {},
    signal?: AbortSignal
  ): Promise<PageResponse<AdminUser>> => {
    const queryParams: Record<string, string | number | boolean> = {};
    if (params.keyword?.trim()) queryParams.keyword = params.keyword.trim();
    if (params.role) queryParams.role = params.role;
    if (typeof params.enabled === 'boolean') queryParams.enabled = params.enabled;
    if (typeof params.page === 'number') queryParams.page = params.page;
    if (typeof params.size === 'number') queryParams.size = params.size;
    if (params.sortBy) queryParams.sortBy = params.sortBy;
    if (params.sortDir) queryParams.sortDir = params.sortDir;

    const response = await apiClient.get<PageResponse<AdminUser>>('/v1/admin/users', {
      params: queryParams,
      signal,
    });
    return response.data;
  },

  /**
   * Retrieves single user details.
   */
  getUserDetail: async (userId: string): Promise<AdminUser> => {
    const response = await apiClient.get<AdminUser>(`/v1/admin/users/${userId}`);
    return response.data;
  },

  /**
   * Retrieves audit logs for a specific user.
   */
  getUserAuditLogs: async (userId: string): Promise<AdminAuditLog[]> => {
    const response = await apiClient.get<AdminAuditLog[]>(`/v1/admin/users/${userId}/audit-logs`);
    return response.data;
  },

  /**
   * Updates user role (USER or ADMIN).
   */
  changeRole: async (userId: string, role: 'USER' | 'ADMIN'): Promise<AdminUser> => {
    const response = await apiClient.patch<AdminUser>(`/v1/admin/users/${userId}/role`, { role });
    return response.data;
  },

  /**
   * Updates user status (enabled or disabled).
   */
  changeStatus: async (userId: string, enabled: boolean): Promise<AdminUser> => {
    const response = await apiClient.patch<AdminUser>(`/v1/admin/users/${userId}/status`, { enabled });
    return response.data;
  },

  /**
   * Soft-deletes a user (disables the account).
   */
  deleteUser: async (userId: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>(`/v1/admin/users/${userId}`);
    return response.data;
  },

  /**
   * Retrieves aggregate system statistics for admin dashboard.
   */
  getStats: async (): Promise<AdminStats> => {
    const response = await apiClient.get<AdminStats>('/v1/admin/stats');
    return response.data;
  },
};
