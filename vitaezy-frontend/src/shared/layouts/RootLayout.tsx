import { Outlet, Link } from 'react-router-dom';
import { useAuthStore } from '../../features/auth/stores/authStore';

export const RootLayout = () => {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="text-xl font-bold text-primary-600">
              Vitaezy
            </Link>
            
            <nav className="flex items-center space-x-4">
              {user ? (
                <>
                  <span className="text-sm text-gray-700">Hi, {user.name}</span>
                  <button
                    onClick={() => logout()}
                    className="text-sm font-medium text-gray-700 hover:text-gray-900"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  Log in
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-gray-50">
        <Outlet />
      </main>
      
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} Vitaezy. All rights reserved.
      </footer>
    </div>
  );
};
