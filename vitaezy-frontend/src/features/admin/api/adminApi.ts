import { apiClient } from '../../../shared/api/apiClient';
import { AdminStats, AdminUser, ApiResponse, PageResponse } from '../../../types';

export interface GetUsersParams {
  keyword?: string;
  role?: 'USER' | 'ADMIN' | '';
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

export const adminApi = {
  /**
   * Retrieves paginated list of users with search and role filter.
   */
  getUsers: async (params: GetUsersParams = {}): Promise<PageResponse<AdminUser>> => {
    const queryParams: Record<string, string | number> = {};
    if (params.keyword?.trim()) queryParams.keyword = params.keyword.trim();
    if (params.role) queryParams.role = params.role;
    if (typeof params.page === 'number') queryParams.page = params.page;
    if (typeof params.size === 'number') queryParams.size = params.size;
    if (params.sortBy) queryParams.sortBy = params.sortBy;
    if (params.sortDir) queryParams.sortDir = params.sortDir;

    const response = await apiClient.get<PageResponse<AdminUser>>('/v1/admin/users', {
      params: queryParams,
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
