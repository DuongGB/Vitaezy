import { useQuery } from '@tanstack/react-query';
import { useEffect, useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { authApi } from '../api/authApi';

/**
 * Custom hook for authentication state management.
 * On mount, attempts to restore the session by refreshing the access token
 * from the HttpOnly refresh token cookie. This handles page reloads gracefully
 * since the access token (memory-only) is lost on refresh.
 */
export const useAuth = () => {
  const { user, accessToken, isAuthenticated, logout, setUser } = useAuthStore();

  // Attempt to restore session on mount via refresh token cookie
  useEffect(() => {
    const restoreSession = async () => {
      // Skip if already authenticated (access token in memory)
      if (accessToken) return;

      try {
        // Try to get a new access token from the refresh token cookie
        const tokenResponse = await authApi.refreshToken();
        useAuthStore.getState().setAccessToken(tokenResponse.accessToken);
      } catch {
        // No valid refresh token cookie — user needs to log in
        // This is normal for first-time visitors, not an error
      }
    };

    restoreSession();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch user profile when we have an access token but no user data
  const { data, isLoading, isError } = useQuery({
    queryKey: ['currentUser'],
    queryFn: authApi.getCurrentUser,
    enabled: !!accessToken && !user,
    retry: false,
  });

  useEffect(() => {
    if (data) {
      setUser(data);
    }
    if (isError) {
      logout();
    }
  }, [data, isError, setUser, logout]);

  const handleLogout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Logout API failed — clear local state anyway
    } finally {
      logout();
    }
  }, [logout]);

  const handleLogoutAll = useCallback(async () => {
    try {
      await authApi.logoutAll();
    } catch {
      // Logout API failed — clear local state anyway
    } finally {
      logout();
    }
  }, [logout]);

  return {
    user,
    isAuthenticated,
    isLoading: isLoading && !!accessToken && !user,
    logout: handleLogout,
    logoutAll: handleLogoutAll,
  };
};
