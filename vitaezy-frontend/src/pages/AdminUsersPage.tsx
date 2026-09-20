import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi, GetUsersParams } from '../features/admin/api/adminApi';
import { AdminUser } from '../types';
import { useAuth } from '../features/auth/hooks/useAuth';
import {
  Users,
  ShieldCheck,
  UserCheck,
  UserX,
  Search,
  ChevronLeft,
  ChevronRight,
  Shield,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Lock,
  Unlock,
} from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user: currentAdmin } = useAuth();

  const [keyword, setKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState<'USER' | 'ADMIN' | ''>('');
  const [page, setPage] = useState(0);
  const pageSize = 15;

  // Notification feedback
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const triggerFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  // 1. Fetch aggregate statistics
  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ['adminStats'],
    queryFn: adminApi.getStats,
  });

  // 2. Fetch users list
  const queryParams: GetUsersParams = {
    keyword,
    role: roleFilter,
    page,
    size: pageSize,
    sortBy: 'createdAt',
    sortDir: 'desc',
  };

  const {
    data: usersData,
    isLoading: isUsersLoading,
    isFetching: isUsersFetching,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ['adminUsers', queryParams],
    queryFn: () => adminApi.getUsers(queryParams),
  });

  // 3. Mutation: Change User Status (Enable / Disable)
  const statusMutation = useMutation({
    mutationFn: ({ userId, enabled }: { userId: string; enabled: boolean }) =>
      adminApi.changeStatus(userId, enabled),
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      queryClient.invalidateQueries({ queryKey: ['adminStats'] });
      triggerFeedback(
        'success',
        `Đã ${updatedUser.enabled ? 'kích hoạt' : 'khoá'} tài khoản ${updatedUser.name || updatedUser.email} thành công.`
      );
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Không thể thay đổi trạng thái người dùng.';
      triggerFeedback('error', msg);
    },
  });

  // 4. Mutation: Change User Role (USER / ADMIN)
  const roleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: 'USER' | 'ADMIN' }) =>
      adminApi.changeRole(userId, role),
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      queryClient.invalidateQueries({ queryKey: ['adminStats'] });
      triggerFeedback(
        'success',
        `Đã cập nhật vai trò của ${updatedUser.name || updatedUser.email} thành ${updatedUser.role}.`
      );
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Không thể thay đổi vai trò người dùng.';
      triggerFeedback('error', msg);
    },
  });

  const handleToggleStatus = (targetUser: AdminUser) => {
    if (targetUser.id === currentAdmin?.id) {
      triggerFeedback('error', 'Bạn không thể tự khoá tài khoản quản trị của chính mình.');
      return;
    }
    const nextStatus = !targetUser.enabled;
    const confirmMsg = nextStatus
      ? `Bạn có chắc muốn kích hoạt lại tài khoản ${targetUser.email}?`
      : `Bạn có chắc muốn khoá tài khoản ${targetUser.email}? Người dùng này sẽ không thể đăng nhập.`;

    if (window.confirm(confirmMsg)) {
      statusMutation.mutate({ userId: targetUser.id, enabled: nextStatus });
    }
  };

  const handleToggleRole = (targetUser: AdminUser) => {
    if (targetUser.id === currentAdmin?.id) {
      triggerFeedback('error', 'Bạn không thể tự giáng chức quản trị của chính mình.');
      return;
    }
    const nextRole: 'USER' | 'ADMIN' = targetUser.role === 'ADMIN' ? 'USER' : 'ADMIN';
    const confirmMsg =
      nextRole === 'ADMIN'
        ? `Nâng quyền ${targetUser.email} lên QUẢN TRỊ VIÊN (ADMIN)?`
        : `Hạ quyền ${targetUser.email} xuống NGƯỜI DÙNG THƯỜNG (USER)?`;

    if (window.confirm(confirmMsg)) {
      roleMutation.mutate({ userId: targetUser.id, role: nextRole });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Top Banner / Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#EAEAEA] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] font-mono text-[#787774] bg-[#F7F6F3] border border-[#EAEAEA] mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
            <span>[ SYSTEM &bull; USER GOVERNANCE ]</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#111111] tracking-tight">
            Quản trị Người dùng
          </h1>
          <p className="text-xs sm:text-sm text-[#787774] mt-1">
            Xem danh sách, kiểm soát trạng thái hoạt động và phân quyền tất cả tài khoản trong hệ thống.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            refetchUsers();
            queryClient.invalidateQueries({ queryKey: ['adminStats'] });
          }}
          disabled={isUsersFetching}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-2 rounded-full border border-[#EAEAEA] bg-white text-xs font-medium text-[#111111] hover:bg-[#F7F6F3] active:scale-[0.98] transition-all shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#787774] ${isUsersFetching ? 'animate-spin' : ''}`} />
          <span>Làm mới dữ liệu</span>
        </button>
      </div>

      {/* Feedback Toast Notification */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-3 text-xs animate-in fade-in duration-200 ${
            feedback.type === 'success'
              ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#EAEAEA] shadow-soft-ambient space-y-2">
          <div className="flex items-center justify-between text-[#787774]">
            <span className="text-xs font-mono uppercase tracking-wider">Tổng người dùng</span>
            <Users className="w-4 h-4 text-[#111111]" />
          </div>
          <div className="text-2xl sm:text-3xl font-serif font-bold text-[#111111]">
            {isStatsLoading ? '...' : stats?.totalUsers.toLocaleString() || 0}
          </div>
          <p className="text-[11px] text-[#787774]">Toàn bộ tài khoản đã đăng ký</p>
        </div>

        {/* Active Users */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#EAEAEA] shadow-soft-ambient space-y-2">
          <div className="flex items-center justify-between text-[#166534]">
            <span className="text-xs font-mono uppercase tracking-wider">Đang hoạt động</span>
            <UserCheck className="w-4 h-4" />
          </div>
          <div className="text-2xl sm:text-3xl font-serif font-bold text-[#166534]">
            {isStatsLoading ? '...' : stats?.activeUsers.toLocaleString() || 0}
          </div>
          <p className="text-[11px] text-[#787774]">Tài khoản hợp lệ và có thể truy cập</p>
        </div>

        {/* Disabled Users */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#EAEAEA] shadow-soft-ambient space-y-2">
          <div className="flex items-center justify-between text-[#991B1B]">
            <span className="text-xs font-mono uppercase tracking-wider">Bị tạm khoá</span>
            <UserX className="w-4 h-4" />
          </div>
          <div className="text-2xl sm:text-3xl font-serif font-bold text-[#991B1B]">
            {isStatsLoading ? '...' : stats?.disabledUsers.toLocaleString() || 0}
          </div>
          <p className="text-[11px] text-[#787774]">Bị vô hiệu hoá quyền đăng nhập</p>
        </div>

        {/* Admin Count */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#EAEAEA] shadow-soft-ambient space-y-2">
          <div className="flex items-center justify-between text-[#111111]">
            <span className="text-xs font-mono uppercase tracking-wider">Quản trị viên</span>
            <ShieldCheck className="w-4 h-4 text-[#111111]" />
          </div>
          <div className="text-2xl sm:text-3xl font-serif font-bold text-[#111111]">
            {isStatsLoading ? '...' : stats?.adminCount.toLocaleString() || 0}
          </div>
          <p className="text-[11px] text-[#787774]">Tài khoản có quyền quản trị tối cao</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#EAEAEA] rounded-2xl p-4 sm:p-5 shadow-soft-ambient flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#787774] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0); // Reset to first page on search
            }}
            placeholder="Tìm theo họ tên, email hoặc số điện thoại..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[#EAEAEA] bg-[#FBFBFA] focus:bg-white focus:outline-none focus:border-[#111111] transition-colors"
          />
        </div>

        {/* Role Filter dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-[#787774] shrink-0">Vai trò:</span>
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as 'USER' | 'ADMIN' | '');
              setPage(0);
            }}
            className="py-2 px-3 text-xs rounded-xl border border-[#EAEAEA] bg-[#FBFBFA] focus:bg-white focus:outline-none focus:border-[#111111] transition-colors"
          >
            <option value="">Tất cả vai trò</option>
            <option value="ADMIN">Quản trị viên (ADMIN)</option>
            <option value="USER">Người dùng (USER)</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-[#EAEAEA] rounded-2xl overflow-hidden shadow-soft-ambient">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EAEAEA] bg-[#FBFBFA] text-[11px] font-mono uppercase tracking-wider text-[#787774]">
                <th className="py-3.5 px-4 font-semibold">Người dùng</th>
                <th className="py-3.5 px-4 font-semibold">Hình thức</th>
                <th className="py-3.5 px-4 font-semibold">Vai trò</th>
                <th className="py-3.5 px-4 font-semibold">Trạng thái</th>
                <th className="py-3.5 px-4 font-semibold">Ngày tham gia</th>
                <th className="py-3.5 px-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA] text-xs">
              {isUsersLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#787774]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-6 h-6 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
                      <span className="font-mono text-[11px]">Đang tải danh sách người dùng...</span>
                    </div>
                  </td>
                </tr>
              ) : !usersData?.content || usersData.content.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#787774]">
                    <p className="font-serif text-sm font-semibold text-[#111111]">Không tìm thấy người dùng nào</p>
                    <p className="text-[11px] mt-1">Thử thay đổi từ khoá tìm kiếm hoặc bộ lọc vai trò.</p>
                  </td>
                </tr>
              ) : (
                usersData.content.map((item) => {
                  const isSelf = item.id === currentAdmin?.id;
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-[#FBFBFA] transition-colors ${
                        !item.enabled ? 'opacity-60 bg-gray-50/50' : ''
                      }`}
                    >
                      {/* User details */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {item.avatarUrl ? (
                            <img
                              src={item.avatarUrl}
                              alt={item.name}
                              className="w-8 h-8 rounded-full border border-[#EAEAEA] object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center text-[10px] font-bold">
                              {item.name?.[0]?.toUpperCase() || 'U'}
                            </div>
                          )}
                          <div>
                            <div className="font-medium text-[#111111] flex items-center gap-1.5">
                              <span>{item.name || 'Chưa cập nhật tên'}</span>
                              {isSelf && (
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-[#111111] text-white">
                                  Bạn
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-[#787774]">{item.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* Provider */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider bg-[#F7F6F3] border border-[#EAEAEA] text-[#787774]">
                          {item.provider}
                        </span>
                      </td>

                      {/* Role Badge & Toggle */}
                      <td className="py-3.5 px-4">
                        {item.role === 'ADMIN' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#111111] text-white shadow-xs">
                            <Shield className="w-3 h-3 text-amber-400" />
                            <span>ADMIN</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F7F6F3] text-[#787774] border border-[#EAEAEA]">
                            USER
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {item.enabled ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#166534]" />
                            <span>Hoạt động</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#991B1B]" />
                            <span>Đã khoá</span>
                          </span>
                        )}
                      </td>

                      {/* Created At */}
                      <td className="py-3.5 px-4 text-[#787774] font-mono text-[11px]">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : '—'}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Change Role */}
                          <button
                            type="button"
                            onClick={() => handleToggleRole(item)}
                            disabled={isSelf || roleMutation.isPending}
                            title={
                              isSelf
                                ? 'Không thể tự đổi vai trò của mình'
                                : item.role === 'ADMIN'
                                ? 'Hạ xuống vai trò User'
                                : 'Nâng cấp lên vai trò Admin'
                            }
                            className={`p-1.5 rounded-lg border text-xs transition-colors ${
                              isSelf
                                ? 'opacity-30 cursor-not-allowed border-transparent text-[#787774]'
                                : 'border-[#EAEAEA] bg-white hover:bg-[#F7F6F3] text-[#111111]'
                            }`}
                          >
                            <Shield className="w-3.5 h-3.5" />
                          </button>

                          {/* Toggle Active / Disabled */}
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(item)}
                            disabled={isSelf || statusMutation.isPending}
                            title={
                              isSelf
                                ? 'Không thể tự khoá tài khoản của mình'
                                : item.enabled
                                ? 'Khoá tài khoản này'
                                : 'Kích hoạt lại tài khoản'
                            }
                            className={`p-1.5 rounded-lg border text-xs transition-colors ${
                              isSelf
                                ? 'opacity-30 cursor-not-allowed border-transparent text-[#787774]'
                                : item.enabled
                                ? 'border-[#FEE2E2] bg-[#FEF2F2] hover:bg-[#FEE2E2]/80 text-[#DC2626]'
                                : 'border-[#DCFCE7] bg-[#DCFCE7] hover:bg-[#DCFCE7]/80 text-[#166534]'
                            }`}
                          >
                            {item.enabled ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {usersData && usersData.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#EAEAEA] bg-[#FBFBFA]">
            <div className="text-[11px] font-mono text-[#787774]">
              Trang {usersData.page + 1} / {usersData.totalPages} &bull; Tổng {usersData.totalElements} tài khoản
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0 || isUsersFetching}
                className="p-1.5 rounded-lg border border-[#EAEAEA] bg-white text-[#111111] hover:bg-[#F7F6F3] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="Trang trước"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setPage((p) => (usersData.last ? p : p + 1))}
                disabled={usersData.last || isUsersFetching}
                className="p-1.5 rounded-lg border border-[#EAEAEA] bg-white text-[#111111] hover:bg-[#F7F6F3] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="Trang sau"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
