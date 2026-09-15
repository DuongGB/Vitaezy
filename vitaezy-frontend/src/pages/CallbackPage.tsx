import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../features/auth/stores/authStore';
import { authApi } from '../features/auth/api/authApi';
import { LoadingSpinner } from '../shared/ui/LoadingSpinner';

export const CallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      const token = searchParams.get('token');
      
      if (!token) {
        setError('No token provided in callback URL.');
        return;
      }

      try {
        // We set token first so API client can use it for getCurrentUser
        // However, useAuthStore.setAuth also sets user. So let's temporarily set it in local storage.
        localStorage.setItem('vitaezy_token', token);
        useAuthStore.getState().initialize(); // This will load token into store so apiClient uses it
        
        const user = await authApi.getCurrentUser();
        setAuth(user, token);
        
        navigate('/', { replace: true });
      } catch (err) {
        console.error('Failed to fetch user in callback:', err);
        setError('Failed to fetch user details. Please try logging in again.');
        localStorage.removeItem('vitaezy_token');
      }
    };

    handleCallback();
  }, [searchParams, navigate, setAuth]);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
        <p className="text-red-600 mb-4">{error}</p>
        <button 
          onClick={() => navigate('/login', { replace: true })}
          className="text-primary-600 hover:underline"
        >
          Return to Login
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
      <LoadingSpinner size="lg" className="text-primary-600 mb-4" />
      <p className="text-gray-600">Completing login...</p>
    </div>
  );
};
