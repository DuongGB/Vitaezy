import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../features/auth/stores/authStore';
import { authApi } from '../features/auth/api/authApi';
import { LoadingSpinner } from '../shared/ui/LoadingSpinner';

/**
 * OAuth2 callback page.
 * Receives a short-lived auth code (NOT a JWT token) from the URL,
 * exchanges it for an access token via secure POST request,
 * and stores the token in memory only.
 */
export const CallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code');
      
      if (!code) {
        setError('No authorization code provided in callback URL.');
        return;
      }

      try {
        // Exchange the auth code for an access token
        // Refresh token is set as HttpOnly cookie automatically
        const tokenResponse = await authApi.exchangeCode(code);
        
        // Store access token in memory (Zustand state)
        useAuthStore.getState().setAccessToken(tokenResponse.accessToken);
        
        // Fetch user profile with the new access token
        const user = await authApi.getCurrentUser();
        setAuth(user, tokenResponse.accessToken);
        
        navigate('/', { replace: true });
      } catch (err) {
        console.error('Failed to exchange auth code:', err);
        setError('Authentication failed. Please try logging in again.');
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
