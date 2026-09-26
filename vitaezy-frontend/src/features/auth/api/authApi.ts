import { apiClient } from '../../../shared/api/apiClient';
import { User } from '../../../types';

interface AuthTokenResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

export const authApi = {
  /**
   * Logs in with username and password (e.g. administrator).
   */
  login: async (credentials: { username: string; password: string }): Promise<AuthTokenResponse> => {
    const response = await apiClient.post('/v1/auth/login', credentials);
    return response.data;
  },

  /**
   * Fetches the currently authenticated user's profile.
   * Accepts an optional explicit access token to avoid race conditions right after login.
   */
  getCurrentUser: async (token?: string): Promise<User> => {
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    const response = await apiClient.get<User>('/v1/auth/me', config);
    if (!response.data || typeof response.data !== 'object' || !response.data.id) {
      throw new Error('Dữ liệu người dùng nhận được từ máy chủ không hợp lệ.');
    }
    return response.data;
  },

  /**
   * Exchanges a short-lived OAuth2 auth code for an access token.
   * The refresh token is set as an HttpOnly cookie automatically.
   */
  exchangeCode: async (code: string): Promise<AuthTokenResponse> => {
    const response = await apiClient.post('/v1/auth/exchange', { code });
    return response.data;
  },

  /**
   * Refreshes the access token using the HttpOnly refresh token cookie.
   * Returns a new access token; new refresh token is set via cookie.
   */
  refreshToken: async (): Promise<AuthTokenResponse> => {
    const response = await apiClient.post('/v1/auth/refresh');
    return response.data;
  },
  
  /**
   * Logs out the current session.
   * Blacklists the access token and revokes the refresh token family.
   */
  logout: async (): Promise<void> => {
    await apiClient.post('/v1/auth/logout');
  },

  /**
   * Logs out from all devices.
   * Revokes all refresh token families for the user.
   */
  logoutAll: async (): Promise<void> => {
    await apiClient.post('/v1/auth/logout-all');
  },
};
