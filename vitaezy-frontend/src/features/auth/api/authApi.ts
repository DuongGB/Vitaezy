import { apiClient } from '../../../shared/api/apiClient';
import { User } from '../stores/authStore';

export const authApi = {
  getCurrentUser: async (): Promise<User> => {
    const response = await apiClient.get('/v1/auth/me');
    return response.data;
  },
  
  logout: async (): Promise<void> => {
    await apiClient.post('/v1/auth/logout');
  },
};
