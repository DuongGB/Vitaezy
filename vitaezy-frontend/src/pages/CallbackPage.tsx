import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../features/auth/stores/authStore';
import { LoadingSpinner } from '../shared/ui/LoadingSpinner';

export const CallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (token) {
      // In a real app, you might want to decode the JWT or fetch user details here
      // For now, we'll just set a dummy user and the token
      setAuth({ id: 'temp-id', email: 'user@example.com', name: 'User' }, token);
      navigate('/', { replace: true });
    } else {
      navigate('/login', { replace: true });
    }
  }, [searchParams, navigate, setAuth]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
      <LoadingSpinner size="lg" className="text-primary-600 mb-4" />
      <p className="text-gray-600">Completing login...</p>
    </div>
  );
};
