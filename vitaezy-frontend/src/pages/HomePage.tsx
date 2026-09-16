import { useAuth } from '../features/auth/hooks/useAuth';
import { Button } from '../shared/ui/Button';
import { useNavigate } from 'react-router-dom';

export const HomePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow px-5 py-6 sm:px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-5">
            {user?.avatarUrl ? (
              <img className="h-16 w-16 rounded-full" src={user.avatarUrl} alt="User Avatar" />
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
                {user?.email} • {user?.provider}
              </p>
            </div>
          </div>
          <div>
            <Button onClick={() => logout()} variant="outline">
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Dashboard Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6 border-t-4 border-blue-500 hover:shadow-lg transition-shadow">
          <h2 className="text-lg font-bold text-gray-800 mb-2">My CVs</h2>
          <p className="text-gray-600 mb-4 text-sm">Create, edit and manage your resumes with ease.</p>
          <Button className="w-full" onClick={() => navigate('/cvs')}>Go to CV Builder</Button>
        </div>

        <div className="bg-white rounded-lg shadow p-6 border-t-4 border-green-500 hover:shadow-lg transition-shadow flex flex-col">
          <h2 className="text-lg font-bold text-gray-800 mb-2">My Portfolios</h2>
          <p className="text-gray-600 mb-4 text-sm flex-grow">Publish your CV with beautiful templates and custom themes.</p>
          <div className="space-y-2">
            <Button className="w-full" onClick={() => navigate('/portfolios')}>Manage Portfolios</Button>
            <Button className="w-full" variant="outline" onClick={() => navigate('/templates')}>Template Gallery</Button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 border-t-4 border-purple-500 hover:shadow-lg transition-shadow">
          <h2 className="text-lg font-bold text-gray-800 mb-2">Import Data</h2>
          <p className="text-gray-600 mb-4 text-sm">Import your LinkedIn profile, existing resume, or view your export history.</p>
          <div className="space-y-2">
            <Button className="w-full" variant="outline">Import Now</Button>
            <Button className="w-full" variant="outline" onClick={() => navigate('/exports')}>Export History</Button>
          </div>
        </div>
      </div>
    </div>
  );
};
