import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { Button } from '../ui/Button';
import { Sparkles, LayoutDashboard, FileText, Globe, LogOut, User as UserIcon } from 'lucide-react';

export const RootLayout: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
      {/* Top Navigation */}
      <header className="bg-white/90 backdrop-blur-md border-b border-gray-200/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="text-xl font-black tracking-tight text-gray-900">
                  Vita<span className="text-blue-600">ezy</span>
                </span>
              </Link>

              {/* Navigation Links */}
              <nav className="hidden md:flex items-center space-x-1 text-sm font-medium">
                <Link
                  to="/"
                  className="px-3 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                >
                  CV Studio
                </Link>
                {isAuthenticated && (
                  <>
                    <Link
                      to="/dashboard"
                      className="px-3 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors flex items-center gap-1.5"
                    >
                      <LayoutDashboard className="w-4 h-4 text-blue-600" /> Bảng điều khiển
                    </Link>
                    <Link
                      to="/cvs"
                      className="px-3 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors flex items-center gap-1.5"
                    >
                      <FileText className="w-4 h-4 text-indigo-600" /> Hồ sơ CV
                    </Link>
                    <Link
                      to="/portfolios"
                      className="px-3 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors flex items-center gap-1.5"
                    >
                      <Globe className="w-4 h-4 text-emerald-600" /> Portfolios
                    </Link>
                  </>
                )}
                <Link
                  to="/templates"
                  className="px-3 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                >
                  Thư viện Mẫu
                </Link>
              </nav>
            </div>

            {/* Auth Actions */}
            <div className="flex items-center gap-3">
              {isAuthenticated && user ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2.5">
                    {user.avatarUrl ? (
                      <img
                        className="h-8 w-8 rounded-full border border-gray-200 object-cover"
                        src={user.avatarUrl}
                        alt="User"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
                        {user.name?.[0]?.toUpperCase() || <UserIcon className="w-4 h-4" />}
                      </div>
                    )}
                    <span className="text-sm font-semibold text-gray-800 hidden sm:inline">
                      {user.name}
                    </span>
                  </div>

                  <button
                    onClick={() => logout()}
                    className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                    title="Đăng xuất"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/login"
                    className="text-xs sm:text-sm font-semibold text-gray-700 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Đăng nhập
                  </Link>

                  <Button
                    size="sm"
                    onClick={() => {
                      const el = document.getElementById('cv-studio');
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth' });
                      } else {
                        navigate('/');
                      }
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm"
                  >
                    Tạo CV Miễn Phí
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 text-center text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-800">Vitaezy</span>
            <span>— Nền tảng Tạo CV & Portfolio Đa Ngành Hàng Đầu</span>
          </div>
          <div className="flex gap-6 text-gray-400">
            <span>Tech</span>
            <span>Creative</span>
            <span>Business</span>
            <span>Academic</span>
          </div>
          <div>
            &copy; {new Date().getFullYear()} Vitaezy Inc. Bảo lưu mọi quyền.
          </div>
        </div>
      </footer>
    </div>
  );
};
