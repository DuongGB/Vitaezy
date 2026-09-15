import { useAuthStore } from '../features/auth/stores/authStore';
import { Button } from '../shared/ui/Button';

export const HomePage = () => {
  const { user, logout } = useAuthStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-lg shadow px-5 py-6 sm:px-6">
        <div className="flex items-center space-x-5">
          {user?.avatarUrl ? (
            <img className="h-16 w-16 rounded-full" src={user.avatarUrl} alt="" />
          ) : (
            <div className="h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center">
              <span className="text-xl font-medium text-primary-700">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {user?.name || 'User'}!
            </h1>
            <p className="text-sm font-medium text-gray-500">
              {user?.email}
            </p>
          </div>
        </div>
        <div className="mt-6">
          <Button onClick={() => logout()} variant="outline">
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
};
