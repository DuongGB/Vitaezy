import { useQuery } from '@tanstack/react-query';
import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { authApi } from '../api/authApi';
import { queryClient } from '../../../shared/api/queryClient';
import { User } from '../../../types';

let sessionPromise: Promise<boolean> | null = null;

/**
 * Singleton function to restore auth session from HttpOnly cookie.
 * Ensures that even if multiple components mount simultaneously,
 * ONLY ONE /v1/auth/refresh request is dispatched.
 * Once checked (even on 401 for guests), it will never retry.
 */
export const restoreAuthSession = async (): Promise<boolean> => {
  // Never attempt token refresh while on OAuth callback URL (code exchange is pending)
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/auth/callback')) {
    return false;
  }

  const { isInitialized, accessToken } = useAuthStore.getState();

  // If already authenticated or initialization already completed (guest or authed), skip!
  if (accessToken) return true;
  if (isInitialized) return false;

  // Deduplicate in-flight restore calls across all components
  if (sessionPromise) {
    return sessionPromise;
  }

  sessionPromise = (async () => {
    useAuthStore.getState().setInitializing(true);
    try {
      const tokenResponse = await authApi.refreshToken();
      useAuthStore.getState().setAccessToken(tokenResponse.accessToken);
      return true;
    } catch {
      // Guest or invalid cookie — normal for visitors, do not retry!
      useAuthStore.getState().setInitialized(true);
      return false;
    } finally {
      useAuthStore.getState().setInitializing(false);
      sessionPromise = null;
    }
  })();

  return sessionPromise;
};

export const useAuth = () => {
  const { user, accessToken, isAuthenticated, isInitialized, isInitializing, logout, setUser } = useAuthStore();

  // Trigger restore session if not yet initialized
  useEffect(() => {
    if (!isInitialized && !isInitializing) {
      restoreAuthSession();
    }
  }, [isInitialized, isInitializing]);

  // Fetch user profile when we have an access token but no user data
  const { data, isLoading, isError } = useQuery<User>({
    queryKey: ['currentUser'],
    queryFn: () => authApi.getCurrentUser(),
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

  const navigate = useNavigate();

  const handleLogout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Logout API failed — clear local state anyway
    } finally {
      queryClient.clear();
      sessionStorage.removeItem('vitaezy_migrate_guest_draft');
      sessionStorage.removeItem('vitaezy_auth_redirect');
      logout();
      navigate('/');
    }
  }, [logout, navigate]);

  const handleLogoutAll = useCallback(async () => {
    try {
      await authApi.logoutAll();
    } catch {
      // Logout API failed — clear local state anyway
    } finally {
      queryClient.clear();
      sessionStorage.removeItem('vitaezy_migrate_guest_draft');
      sessionStorage.removeItem('vitaezy_auth_redirect');
      logout();
      navigate('/');
    }
  }, [logout, navigate]);

  return {
    user,
    isAuthenticated,
    isInitialized,
    isLoading: (!isInitialized && isInitializing) || (isLoading && !!accessToken && !user),
    logout: handleLogout,
    logoutAll: handleLogoutAll,
  };
};
