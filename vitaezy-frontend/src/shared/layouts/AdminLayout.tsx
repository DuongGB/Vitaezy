import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks/useAuth';
import {
  Users,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Activity,
} from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';

/**
 * Dedicated administrative layout for Vitaezy System Administrators.
 * Completely decoupled from the consumer-facing RootLayout to ensure
 * a focused, distraction-free account governance workspace.
 */
export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const isUsersActive = location.pathname === '/admin' || location.pathname.startsWith('/admin/users');

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#111111]">
      {/* Admin Top Navigation Cockpit */}
      <header className="sticky top-0 z-40 bg-[#111111] text-white border-b border-neutral-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand + Console Tag + Navigation */}
          <div className="flex items-center gap-6">
            <Link to="/admin/users" className="flex items-center gap-2.5 group">
              <span className="font-serif italic font-bold text-xl tracking-tight text-white group-hover:opacity-90 transition-opacity">
                Vitaezy
              </span>
              <span className="px-2 py-0.5 text-[9px] font-mono font-semibold uppercase tracking-[0.2em] bg-neutral-800 border border-neutral-700 text-amber-300 rounded">
                Admin Console
              </span>
            </Link>

            {/* Vertical Divider */}
            <div className="hidden sm:block h-5 w-[1px] bg-neutral-800" />

            {/* Admin Nav Tabs */}
            <nav className="flex items-center gap-1.5">
              <Link
                to="/admin/users"
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-2 ${
                  isUsersActive
                    ? 'bg-white/10 text-white font-semibold'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>Quản lý Tài khoản</span>
              </Link>
            </nav>
          </div>

          {/* Right: System Status + Client App Shortcut + Profile + Logout */}
          <div className="flex items-center gap-3">
            {/* Live Operational Health Status */}
            <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-[11px] font-mono text-neutral-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-neutral-300 font-medium">Hệ thống Trực tuyến</span>
            </div>

            {/* Quick Exit: Back to User App */}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-neutral-300 hover:text-white hover:bg-neutral-800 border border-neutral-700/80 transition-colors"
              title="Mở giao diện người dùng Vitaezy"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Giao diện User</span>
            </Link>

            {/* Admin User Info Pill */}
            <div className="flex items-center gap-2 pl-2 border-l border-neutral-800">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name || 'Admin'}
                  className="w-7 h-7 rounded-full border border-neutral-700 object-cover"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-neutral-800 text-amber-400 border border-neutral-700 flex items-center justify-center text-[10px] font-bold">
                  {(user?.name || user?.email || 'A').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="hidden lg:flex flex-col text-left">
                <span className="text-xs font-medium text-white max-w-[120px] truncate leading-tight">
                  {user?.name || user?.email}
                </span>
                <span className="text-[10px] font-mono text-amber-400 flex items-center gap-1">
                  <ShieldCheck className="w-2.5 h-2.5 inline" /> ADMIN
                </span>
              </div>
            </div>

            {/* Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 rounded-lg transition-colors"
              title="Đăng xuất khỏi bảng quản trị"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Admin Workspace Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ErrorBoundary
          fallbackTitle="Lỗi không gian Quản trị"
          fallbackMessage="Đã xảy ra sự cố khi tải không gian quản trị. Vui lòng làm mới trang."
        >
          <Outlet />
        </ErrorBoundary>
      </main>

      {/* Admin Minimalist Console Footer */}
      <footer className="border-t border-[#EAEAEA] bg-white py-4 text-xs text-[#787774] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] font-mono">
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-neutral-500" />
            <span>Vitaezy Account Governance & Security Console</span>
          </div>
          <div className="text-neutral-400">
            Chỉ dành cho Quản trị viên được ủy quyền &bull; Phiên bản 1.0.0
          </div>
        </div>
      </footer>
    </div>
  );
};
