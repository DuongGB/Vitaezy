import axios from 'axios';
import { useAuthStore } from '../../features/auth/stores/authStore';
import { queryClient } from './queryClient';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Required to send/receive HttpOnly cookies
});

// Request interceptor: attach access token from memory & current locale
apiClient.interceptors.request.use((config) => {
  const accessToken = useAuthStore.getState().accessToken;
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  
  // Attach client language for backend i18n
  const currentLang = localStorage.getItem('vitaezy_lang') || 'vi';
  config.headers['Accept-Language'] = currentLang;

  return config;
});

// Response interceptor: auto-refresh on 401
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => {
    // Defensive check: reject unexpectedly received HTML responses for API calls (e.g. gateway redirects)
    if (typeof response.data === 'string' && (response.data.trim().startsWith('<!DOCTYPE html') || response.data.trim().startsWith('<html'))) {
      return Promise.reject(new Error('Phản hồi từ máy chủ không hợp lệ (HTML thay vì JSON).'));
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Don't retry refresh or exchange endpoints to avoid infinite loops
    const isAuthEndpoint =
      originalRequest.url?.includes('/auth/refresh') ||
      originalRequest.url?.includes('/auth/exchange');

    // ONLY attempt token refresh if the original request was sent with an Authorization header.
    // If there was NO Authorization header, the caller is a GUEST.
    // A 401 for a guest must NOT trigger /auth/refresh, as guests do not have a valid session.
    const hadAuthHeader = !!originalRequest.headers?.Authorization;

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint && hadAuthHeader) {
      if (isRefreshing) {
        // Queue requests while refresh is in progress
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Attempt to refresh the access token using the HttpOnly cookie
        const response = await apiClient.post('/v1/auth/refresh');
        const newAccessToken: string = response.data.accessToken;

        useAuthStore.getState().setAccessToken(newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        processQueue(null, newAccessToken);

        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().logout();
        queryClient.clear();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
