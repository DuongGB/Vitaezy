import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { adminApi, GetUsersParams } from '../features/admin/api/adminApi';
import { AdminUser } from '../types';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useDebounce } from '../shared/hooks';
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
  Lock,
  Unlock,
  Eye,
  Copy,
  Check,
  KeyRound,
  FilterX,
  Loader2,
  X,
  History,
} from 'lucide-react';
import { notify } from '../shared/lib/notify';
import { AdminUserDetailModal } from '../features/admin/components/AdminUserDetailModal';

export const AdminUsersPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user: currentAdmin } = useAuth();

  // Instant input state for zero-latency typing
  const [searchKeyword, setSearchKeyword] = useState('');
  // Debounced search term (350ms) to eliminate API spam and reduce backend workload
  const debouncedKeyword = useDebounce(searchKeyword.trim(), 350);

  // Recent searches cache from localStorage
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('vitaezy_admin_recent_searches');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [roleFilter, setRoleFilter] = useState<'USER' | 'ADMIN' | ''>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'DISABLED'>('ALL');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(15);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Detail Modal state
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Reset pagination to first page whenever debounced search keyword changes
  useEffect(() => {
    setPage(0);
  }, [debouncedKeyword]);

  // Persist recent searches (up to 5 items) when a valid search is performed
  useEffect(() => {
    const trimmed = debouncedKeyword.trim();
    if (trimmed.length >= 2) {
      setRecentSearches((prev) => {
        const updated = [trimmed, ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 5);
        try {
          localStorage.setItem('vitaezy_admin_recent_searches', JSON.stringify(updated));
        } catch {
          // ignore storage error
        }
        return updated;
      });
    }
  }, [debouncedKeyword]);

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('vitaezy_admin_recent_searches');
  };

  // 1. Fetch aggregate statistics
  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ['adminStats'],
    queryFn: adminApi.getStats,
  });

  // 2. Fetch users list with debounced keyword, role, and enabled status
  const queryParams: GetUsersParams = {
    keyword: debouncedKeyword,
    role: roleFilter,
    enabled: statusFilter === 'ACTIVE' ? true : statusFilter === 'DISABLED' ? false : undefined,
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
    queryFn: ({ signal }) => adminApi.getUsers(queryParams, signal),
    placeholderData: keepPreviousData,
  });

  const isDebouncing = searchKeyword.trim() !== debouncedKeyword;

  const totalElements = usersData?.totalElements ?? 0;
  const totalPages = usersData?.totalPages ?? 1;
  const isLastPage = usersData?.last ?? true;

  // 3. Mutation: Change User Status (Enable / Disable)
  const statusMutation = useMutation({
    mutationFn: ({ userId, enabled }: { userId: string; enabled: boolean }) =>
      adminApi.changeStatus(userId, enabled),
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      queryClient.invalidateQueries({ queryKey: ['adminStats'] });
      if (selectedUser?.id === updatedUser.id) {
        setSelectedUser(updatedUser);
      }
      notify.success(
        `Đã ${updatedUser.enabled ? 'kích hoạt' : 'khoá'} tài khoản ${updatedUser.name || updatedUser.email} thành công.`
      );
    },
    onError: (err: unknown) => {
      let msg = 'Không thể thay đổi trạng thái người dùng.';
      if (isAxiosError(err) && err.response?.data?.message) {
        msg = err.response.data.message;
      }
      notify.error(msg);
    },
  });

  // 4. Mutation: Change User Role (USER / ADMIN)
  const roleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: 'USER' | 'ADMIN' }) =>
      adminApi.changeRole(userId, role),
    onSuccess: (updatedUser) => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      queryClient.invalidateQueries({ queryKey: ['adminStats'] });
      if (selectedUser?.id === updatedUser.id) {
        setSelectedUser(updatedUser);
      }
      notify.success(
        `Đã cập nhật vai trò của ${updatedUser.name || updatedUser.email} thành ${updatedUser.role}.`
      );
    },
    onError: (err: unknown) => {
      let msg = 'Không thể thay đổi vai trò người dùng.';
      if (isAxiosError(err) && err.response?.data?.message) {
        msg = err.response.data.message;
      }
      notify.error(msg);
    },
  });

  const handleToggleStatus = (targetUser: AdminUser) => {
    if (targetUser.id === currentAdmin?.id) {
      notify.error('Bạn không thể tự khoá tài khoản quản trị của chính mình.');
      return;
    }
    const nextStatus = !targetUser.enabled;
    const confirmTitle = nextStatus ? 'Kích hoạt tài khoản' : 'Khóa tài khoản người dùng';
    const confirmMsg = nextStatus
      ? `Bạn có chắc muốn kích hoạt lại tài khoản ${targetUser.email}? Người dùng sẽ có thể đăng nhập bình thường.`
      : `Bạn có chắc muốn khoá tài khoản ${targetUser.email}? Phiên đăng nhập sẽ bị chấm dứt và không thể truy cập hệ thống.`;

    notify.confirm({
      title: confirmTitle,
      description: confirmMsg,
      confirmText: nextStatus ? 'Kích hoạt' : 'Khóa tài khoản',
      cancelText: 'Hủy',
      isDestructive: !nextStatus,
      onConfirm: async () => {
        statusMutation.mutate({ userId: targetUser.id, enabled: nextStatus });
      },
    });
  };

  const handleToggleRole = (targetUser: AdminUser) => {
    if (targetUser.id === currentAdmin?.id) {
      notify.error('Bạn không thể tự giáng chức quản trị của chính mình.');
      return;
    }
    const nextRole: 'USER' | 'ADMIN' = targetUser.role === 'ADMIN' ? 'USER' : 'ADMIN';
    const confirmTitle = nextRole === 'ADMIN' ? 'Nâng quyền Quản trị viên' : 'Hạ quyền Người dùng';
    const confirmMsg =
      nextRole === 'ADMIN'
        ? `Nâng quyền ${targetUser.email} lên QUẢN TRỊ VIÊN (ADMIN)? Tài khoản sẽ có quyền can thiệp và kiểm soát người dùng khác.`
        : `Hạ quyền ${targetUser.email} xuống NGƯỜI DÙNG THƯỜNG (USER)? Tài khoản sẽ mất quyền truy cập Admin Console.`;

    notify.confirm({
      title: confirmTitle,
      description: confirmMsg,
      confirmText: nextRole === 'ADMIN' ? 'Nâng quyền ADMIN' : 'Hạ quyền USER',
      cancelText: 'Hủy',
      isDestructive: nextRole === 'USER',
      onConfirm: async () => {
        roleMutation.mutate({ userId: targetUser.id, role: nextRole });
      },
    });
  };

  const handleCopyId = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    notify.success('Đã sao chép UUID người dùng.');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpenDetail = (item: AdminUser) => {
    setSelectedUser(item);
    setIsDetailOpen(true);
  };

  const resetFilters = () => {
    setSearchKeyword('');
    setRoleFilter('');
    setStatusFilter('ALL');
    setPage(0);
  };

  const hasActiveFilters = Boolean(searchKeyword.trim() || roleFilter || statusFilter !== 'ALL');

  const getProviderBadge = (provider: string) => {
    switch (provider) {
      case 'GOOGLE':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-red-50 text-red-700 border border-red-200">
            <span className="font-bold text-[10px]">G</span> Google
          </span>
        );
      case 'GITHUB':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-neutral-900 text-white border border-neutral-800">
            <span className="font-bold text-[10px]">GH</span> GitHub
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-neutral-100 text-neutral-700 border border-neutral-200">
            <KeyRound className="w-3 h-3 text-neutral-500" /> Local
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Cockpit Top Bar / Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-[0.2em] font-mono text-neutral-600 bg-neutral-100 border border-neutral-200 mb-2">
            <ShieldCheck className="w-3 h-3 text-amber-500" />
            <span>QUẢN TRỊ BẢO MẬT & TÀI KHOẢN</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-neutral-900 tracking-tight">
            Quản trị Tài khoản Người dùng
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1 max-w-2xl">
            Trung tâm giám sát tập trung tài khoản, cấp quyền bảo mật và kiểm soát quyền truy cập toàn hệ thống Vitaezy.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              refetchUsers();
              queryClient.invalidateQueries({ queryKey: ['adminStats'] });
            }}
            disabled={isUsersFetching}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-neutral-300 bg-white text-xs font-medium text-neutral-800 hover:bg-neutral-50 active:scale-[0.98] transition-all shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-neutral-600 ${isUsersFetching ? 'animate-spin' : ''}`} />
            <span>Làm mới danh sách</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards - Interactive Governance Cockpit */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users */}
        <button
          type="button"
          onClick={() => {
            setStatusFilter('ALL');
            setRoleFilter('');
            setPage(0);
          }}
          className={`p-4 sm:p-5 rounded-2xl bg-white border text-left shadow-sm space-y-1.5 transition-all hover:border-neutral-400 hover:shadow-md ${
            statusFilter === 'ALL' && !roleFilter ? 'ring-2 ring-neutral-900 border-neutral-900' : 'border-neutral-200'
          }`}
          title="Bấm để xem tất cả người dùng"
        >
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-[11px] font-mono uppercase tracking-wider">Tổng tài khoản</span>
            <div className="p-1.5 rounded-lg bg-neutral-100 text-neutral-800">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-serif font-bold text-neutral-900">
            {isStatsLoading ? '...' : stats?.totalUsers.toLocaleString() || 0}
          </div>
          <p className="text-[11px] text-neutral-500 font-mono">Bấm để đặt lại bộ lọc</p>
        </button>

        {/* Active Users */}
        <button
          type="button"
          onClick={() => {
            setStatusFilter('ACTIVE');
            setPage(0);
          }}
          className={`p-4 sm:p-5 rounded-2xl bg-white border text-left shadow-sm space-y-1.5 transition-all hover:border-emerald-400 hover:shadow-md ${
            statusFilter === 'ACTIVE' ? 'ring-2 ring-emerald-600 border-emerald-600 bg-emerald-50/20' : 'border-neutral-200'
          }`}
          title="Bấm để lọc người dùng đang hoạt động"
        >
          <div className="flex items-center justify-between text-emerald-700">
            <span className="text-[11px] font-mono uppercase tracking-wider">Đang hoạt động</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-serif font-bold text-emerald-700">
            {isStatsLoading ? '...' : stats?.activeUsers.toLocaleString() || 0}
          </div>
          <p className="text-[11px] text-neutral-500 font-mono">Bấm để lọc hoạt động</p>
        </button>

        {/* Disabled Users */}
        <button
          type="button"
          onClick={() => {
            setStatusFilter('DISABLED');
            setPage(0);
          }}
          className={`p-4 sm:p-5 rounded-2xl bg-white border text-left shadow-sm space-y-1.5 transition-all hover:border-red-400 hover:shadow-md ${
            statusFilter === 'DISABLED' ? 'ring-2 ring-red-600 border-red-600 bg-red-50/20' : 'border-neutral-200'
          }`}
          title="Bấm để lọc người dùng bị tạm khóa"
        >
          <div className="flex items-center justify-between text-red-700">
            <span className="text-[11px] font-mono uppercase tracking-wider">Đã tạm khóa</span>
            <div className="p-1.5 rounded-lg bg-red-50 text-red-700">
              <UserX className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-serif font-bold text-red-700">
            {isStatsLoading ? '...' : stats?.disabledUsers.toLocaleString() || 0}
          </div>
          <p className="text-[11px] text-neutral-500 font-mono">Bấm để lọc tài khoản khóa</p>
        </button>

        {/* Admin Count */}
        <button
          type="button"
          onClick={() => {
            setRoleFilter('ADMIN');
            setPage(0);
          }}
          className={`p-4 sm:p-5 rounded-2xl bg-white border text-left shadow-sm space-y-1.5 transition-all hover:border-amber-400 hover:shadow-md ${
            roleFilter === 'ADMIN' ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-50/20' : 'border-neutral-200'
          }`}
          title="Bấm để lọc các Quản trị viên"
        >
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-[11px] font-mono uppercase tracking-wider">Quản trị viên</span>
            <div className="p-1.5 rounded-lg bg-neutral-900 text-amber-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-serif font-bold text-neutral-900">
            {isStatsLoading ? '...' : stats?.adminCount.toLocaleString() || 0}
          </div>
          <p className="text-[11px] text-neutral-500 font-mono">Bấm để lọc quản trị viên</p>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Keyword Search with Debounce & Cancellation */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Tìm theo họ tên, email người dùng..."
              className="w-full pl-9 pr-14 py-2 text-xs rounded-xl border border-neutral-200 bg-neutral-50/50 focus:bg-white focus:outline-none focus:border-neutral-900 transition-colors"
            />
            {/* Real-time Debounce Indicator & Instant Clear Button */}
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {(isDebouncing || isUsersFetching) && (
                <Loader2 className="w-3.5 h-3.5 text-amber-500 animate-spin" />
              )}
              {searchKeyword && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchKeyword('');
                    setPage(0);
                  }}
                  className="p-1 text-neutral-400 hover:text-neutral-700 rounded-full hover:bg-neutral-200 transition-colors"
                  title="Xóa tìm kiếm"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Role Filter & Page Size Selector */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono text-neutral-500 shrink-0">Vai trò:</span>
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value as 'USER' | 'ADMIN' | '');
                  setPage(0);
                }}
                className="py-2 px-3 text-xs rounded-xl border border-neutral-200 bg-neutral-50/50 focus:bg-white focus:outline-none focus:border-neutral-900 transition-colors"
              >
                <option value="">Tất cả vai trò</option>
                <option value="ADMIN">Quản trị viên (ADMIN)</option>
                <option value="USER">Người dùng (USER)</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono text-neutral-500 shrink-0">Trạng thái:</span>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'DISABLED');
                  setPage(0);
                }}
                className="py-2 px-3 text-xs rounded-xl border border-neutral-200 bg-neutral-50/50 focus:bg-white focus:outline-none focus:border-neutral-900 transition-colors"
              >
                <option value="ALL">Tất cả trạng thái</option>
                <option value="ACTIVE">Đang hoạt động</option>
                <option value="DISABLED">Đã tạm khóa</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono text-neutral-500 shrink-0">Hiển thị:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(0);
                }}
                className="py-2 px-3 text-xs rounded-xl border border-neutral-200 bg-neutral-50/50 focus:bg-white focus:outline-none focus:border-neutral-900 transition-colors"
              >
                <option value={10}>10 / trang</option>
                <option value={15}>15 / trang</option>
                <option value={25}>25 / trang</option>
                <option value={50}>50 / trang</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-neutral-600 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200 transition-colors"
                title="Xóa bộ lọc"
              >
                <FilterX className="w-3.5 h-3.5" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>
        </div>

        {/* Recent Search Queries Bar */}
        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-100 text-xs">
            <span className="text-[11px] font-mono text-neutral-400 flex items-center gap-1 shrink-0">
              <History className="w-3 h-3 text-neutral-400" />
              <span>Tìm gần đây:</span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5 flex-1">
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setSearchKeyword(term);
                    setPage(0);
                  }}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-mono transition-colors border ${
                    searchKeyword === term
                      ? 'bg-neutral-900 text-white border-neutral-800'
                      : 'bg-neutral-50 hover:bg-neutral-100 text-neutral-700 border-neutral-200'
                  }`}
                  title={`Tìm kiếm "${term}"`}
                >
                  {term}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={clearRecentSearches}
              className="text-[10px] font-mono text-neutral-400 hover:text-red-500 transition-colors shrink-0 underline"
            >
              Xóa lịch sử
            </button>
          </div>
        )}
      </div>

      {/* Admin Users Table */}
      <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-[11px] font-mono uppercase tracking-wider text-neutral-600">
                <th className="py-3.5 px-4 font-semibold">Tài khoản & Email</th>
                <th className="py-3.5 px-4 font-semibold">Phương thức</th>
                <th className="py-3.5 px-4 font-semibold">Vai trò</th>
                <th className="py-3.5 px-4 font-semibold">Trạng thái</th>
                <th className="py-3.5 px-4 font-semibold">Ngày tham gia</th>
                <th className="py-3.5 px-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 text-xs">
              {isUsersLoading ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-neutral-500">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="w-7 h-7 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin" />
                      <span className="font-mono text-xs">Đang nạp danh sách tài khoản từ CSDL...</span>
                    </div>
                  </td>
                </tr>
              ) : !usersData?.content || usersData.content.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-neutral-500">
                    <div className="max-w-sm mx-auto space-y-2">
                      <p className="font-serif text-base font-semibold text-neutral-900">Không tìm thấy tài khoản</p>
                      <p className="text-xs text-neutral-500">
                        Không có tài khoản nào phù hợp với từ khoá tìm kiếm hoặc bộ lọc hiện tại.
                      </p>
                      {hasActiveFilters && (
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={resetFilters}
                            className="px-3.5 py-1.5 rounded-lg bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800 transition-colors"
                          >
                            Xóa bộ lọc
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                usersData.content.map((item) => {
                  const isSelf = item.id === currentAdmin?.id;
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-neutral-50/80 transition-colors cursor-pointer ${
                        !item.enabled ? 'bg-red-50/30' : ''
                      }`}
                      onClick={() => handleOpenDetail(item)}
                    >
                      {/* User Account Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {item.avatarUrl ? (
                            <img
                              src={item.avatarUrl}
                              alt={item.name}
                              className="w-9 h-9 rounded-full border border-neutral-200 object-cover shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-neutral-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
                              {item.name?.[0]?.toUpperCase() || item.email?.charAt(0).toUpperCase() || 'U'}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-medium text-neutral-900 flex items-center gap-1.5">
                              <span className="truncate">{item.name || 'Chưa cập nhật tên'}</span>
                              {isSelf && (
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-neutral-900 text-white shrink-0">
                                  Bạn
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-neutral-500 truncate">{item.email}</div>
                            {/* Copyable UUID badge */}
                            <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-400 mt-0.5">
                              <span className="truncate max-w-[140px]">{item.id}</span>
                              <button
                                type="button"
                                onClick={(e) => handleCopyId(item.id, e)}
                                className="hover:text-neutral-900 p-0.5 rounded transition-colors"
                                title="Sao chép UUID"
                              >
                                {copiedId === item.id ? (
                                  <Check className="w-2.5 h-2.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-2.5 h-2.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Auth Provider */}
                      <td className="py-3.5 px-4">{getProviderBadge(item.provider)}</td>

                      {/* Role Badge */}
                      <td className="py-3.5 px-4">
                        {item.role === 'ADMIN' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-neutral-900 text-amber-300 border border-neutral-800 shadow-xs">
                            <Shield className="w-3 h-3 text-amber-400" />
                            <span>ADMIN</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-neutral-100 text-neutral-600 border border-neutral-200">
                            USER
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {item.enabled ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                            <span>Hoạt động</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-red-50 text-red-700 border border-red-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                            <span>Đã khoá</span>
                          </span>
                        )}
                      </td>

                      {/* Created At */}
                      <td className="py-3.5 px-4 text-neutral-500 font-mono text-[11px]">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : '—'}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Detail */}
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(item)}
                            title="Xem chi tiết tài khoản"
                            className="p-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-100 text-neutral-700 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Toggle Role */}
                          <button
                            type="button"
                            onClick={() => handleToggleRole(item)}
                            disabled={isSelf || roleMutation.isPending}
                            title={
                              isSelf
                                ? 'Không thể tự đổi vai trò của mình'
                                : item.role === 'ADMIN'
                                ? 'Hạ xuống vai trò USER'
                                : 'Nâng cấp lên vai trò ADMIN'
                            }
                            className={`p-1.5 rounded-lg border text-xs transition-colors ${
                              isSelf
                                ? 'opacity-30 cursor-not-allowed border-transparent text-neutral-400'
                                : 'border-neutral-200 bg-white hover:bg-neutral-100 text-neutral-800'
                            }`}
                          >
                            <Shield className="w-3.5 h-3.5 text-amber-500" />
                          </button>

                          {/* Toggle Status (Lock / Unlock) */}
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
                                ? 'opacity-30 cursor-not-allowed border-transparent text-neutral-400'
                                : item.enabled
                                ? 'border-red-200 bg-red-50 hover:bg-red-100 text-red-600'
                                : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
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

        {/* Pagination Controls */}
        {usersData && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3.5 border-t border-neutral-200 bg-neutral-50 text-[11px] font-mono text-neutral-600">
            <div>
              Hiển thị{' '}
              <span className="font-semibold text-neutral-900">
                {totalElements === 0 ? 0 : page * pageSize + 1} -{' '}
                {Math.min((page + 1) * pageSize, totalElements)}
              </span>{' '}
              trong tổng số <span className="font-semibold text-neutral-900">{totalElements}</span> tài khoản
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage(0)}
                  disabled={page === 0 || isUsersFetching}
                  className="px-2 py-1 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Đầu
                </button>

                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0 || isUsersFetching}
                  className="p-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  title="Trang trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <span className="px-2.5 py-1 rounded-lg bg-neutral-200 font-semibold text-neutral-800">
                  {page + 1} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => setPage((p) => (isLastPage ? p : p + 1))}
                  disabled={isLastPage || isUsersFetching}
                  className="p-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  title="Trang sau"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setPage(totalPages - 1)}
                  disabled={isLastPage || isUsersFetching}
                  className="px-2 py-1 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Cuối
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Account Detail Modal */}
      <AdminUserDetailModal
        user={selectedUser}
        currentAdminId={currentAdmin?.id}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onToggleStatus={handleToggleStatus}
        onToggleRole={handleToggleRole}
        isStatusPending={statusMutation.isPending}
        isRolePending={roleMutation.isPending}
      />
    </div>
  );
};
