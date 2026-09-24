import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/hooks/useAuth';
import { ShieldAlert } from 'lucide-react';

/**
 * Route guard that ensures only authenticated users with ADMIN role can access children.
 */
export const AdminRoute: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-mono text-[#787774]">Đang xác thực quyền Quản trị viên...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user?.role !== 'ADMIN') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#EAEAEA] rounded-2xl p-8 text-center space-y-4 shadow-soft-ambient">
          <div className="w-12 h-12 rounded-xl bg-[#FEF2F2] border border-[#FEE2E2] flex items-center justify-center mx-auto text-[#DC2626]">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-xl font-bold text-[#111111]">Từ chối truy cập</h2>
          <p className="text-xs text-[#787774] leading-relaxed">
            Tài khoản của bạn không có quyền Quản trị viên (ADMIN) để truy cập trang này. Vui lòng đăng nhập với tài khoản có thẩm quyền.
          </p>
          <div className="pt-2">
            <a
              href="/"
              className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-medium hover:bg-[#2A2A2A] transition-all"
            >
              Về Trang chủ
            </a>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
};
