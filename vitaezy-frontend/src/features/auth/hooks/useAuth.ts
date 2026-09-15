import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { authApi } from '../api/authApi';

export const useAuth = () => {
  const { user, token, isAuthenticated, loadFromStorage, logout, setAuth } = useAuthStore();

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  const { data, isLoading, error } = useQuery({
    queryKey: ['currentUser'],
    queryFn: authApi.getCurrentUser,
    enabled: isAuthenticated && !user,
    retry: false,
  });

  useEffect(() => {
    if (data && token) {
      setAuth(data, token);
    }
    if (error) {
      logout();
    }
  }, [data, error, token, setAuth, logout]);

  return {
    user,
    isAuthenticated,
    isLoading: isLoading && isAuthenticated && !user,
  };
};
