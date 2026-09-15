import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { authApi } from '../api/authApi';

export const useAuth = () => {
  const { user, token, isAuthenticated, initialize, logout, setUser } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['currentUser'],
    queryFn: authApi.getCurrentUser,
    enabled: !!token && !user,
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

  return {
    user,
    isAuthenticated,
    isLoading: isLoading && !!token && !user,
    logout,
  };
};
