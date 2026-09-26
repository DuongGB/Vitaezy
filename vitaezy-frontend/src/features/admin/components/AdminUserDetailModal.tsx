import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AdminUser } from '../../../types';
import { adminApi } from '../api/adminApi';
import {
  X,
  Copy,
  Check,
  Shield,
  Calendar,
  Mail,
  UserCheck,
  UserX,
  Lock,
  Unlock,
  KeyRound,
  Fingerprint,
  History,
} from 'lucide-react';
import { notify } from '../../../shared/lib/notify';

interface AdminUserDetailModalProps {
  user: AdminUser | null;
  currentAdminId?: string;
  isOpen: boolean;
  onClose: () => void;
  onToggleStatus: (user: AdminUser) => void;
  onToggleRole: (user: AdminUser) => void;
  isStatusPending: boolean;
  isRolePending: boolean;
}

export const AdminUserDetailModal: React.FC<AdminUserDetailModalProps> = ({
  user,
  currentAdminId,
  isOpen,
  onClose,
  onToggleStatus,
  onToggleRole,
  isStatusPending,
  isRolePending,
}) => {
  const [copiedId, setCopiedId] = useState(false);

  // Fetch immutable audit logs for this user account
  const { data: auditLogs = [], isLoading: isAuditLogsLoading } = useQuery({
    queryKey: ['adminUserAuditLogs', user?.id],
    queryFn: () => (user?.id ? adminApi.getUserAuditLogs(user.id) : Promise.resolve([])),
    enabled: Boolean(user?.id && isOpen),
  });

  if (!isOpen || !user) return null;

  const isSelf = user.id === currentAdminId;

  const handleCopyId = () => {
    navigator.clipboard.writeText(user.id);
    setCopiedId(true);
    notify.success('Đã sao chép UUID người dùng vào bộ nhớ tạm.');
    setTimeout(() => setCopiedId(false), 2000);
  };

  const getProviderBadge = (provider: string) => {
    switch (provider) {
      case 'GOOGLE':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-red-50 text-red-700 border border-red-200">
            <span className="font-bold text-[10px]">G</span> Google OAuth
          </span>
        );
      case 'GITHUB':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-neutral-900 text-white border border-neutral-800">
            <span className="font-bold text-[10px]">GH</span> GitHub OAuth
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium bg-gray-100 text-gray-800 border border-gray-200">
            <KeyRound className="w-3 h-3" /> Email & Mật khẩu (Local)
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div
        className="relative bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-neutral-200 overflow-hidden transform transition-all max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-neutral-900 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-neutral-800 text-amber-400">
              <Fingerprint className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-white">Chi tiết Tài khoản</h3>
              <p className="text-[11px] text-neutral-400 font-mono">Thông tin kiểm toán định danh người dùng</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - Scrollable */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* User Profile Header */}
          <div className="flex items-center gap-4 p-4 rounded-xl bg-neutral-50 border border-neutral-200">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name || 'User'}
                className="w-14 h-14 rounded-full border-2 border-white shadow-sm object-cover"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-neutral-900 text-white flex items-center justify-center text-lg font-bold shadow-sm">
                {(user.name || user.email).charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-neutral-900 text-base truncate">
                  {user.name || 'Chưa cập nhật tên'}
                </h4>
                {isSelf && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-neutral-900 text-white">
                    Tài khoản của bạn
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-500 font-mono truncate flex items-center gap-1 mt-0.5">
                <Mail className="w-3 h-3 shrink-0" />
                <span>{user.email}</span>
              </p>
              <div className="flex items-center gap-2 mt-2">
                {user.role === 'ADMIN' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-neutral-900 text-amber-300 border border-neutral-800">
                    <Shield className="w-3 h-3 text-amber-400" />
                    ADMIN
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-neutral-200 text-neutral-700">
                    USER
                  </span>
                )}

                {user.enabled ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    Hoạt động
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-50 text-red-700 border border-red-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                    Đã khóa
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Detailed Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {/* User ID */}
            <div className="col-span-1 sm:col-span-2 p-3 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">Mã định danh (UUID)</span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-neutral-800 text-[11px] truncate select-all">{user.id}</span>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="p-1 text-neutral-500 hover:text-neutral-900 rounded hover:bg-neutral-200 transition-colors shrink-0"
                  title="Sao chép UUID"
                >
                  {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Auth Provider */}
            <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">Phương thức đăng nhập</span>
              <div>{getProviderBadge(user.provider)}</div>
            </div>

            {/* Created At */}
            <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">Ngày đăng ký</span>
              <div className="flex items-center gap-1.5 text-neutral-700 font-mono text-[11px]">
                <Calendar className="w-3 h-3 text-neutral-400" />
                <span>
                  {user.createdAt ? new Date(user.createdAt).toLocaleString('vi-VN') : '—'}
                </span>
              </div>
            </div>

            {/* Updated At */}
            <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">Cập nhật gần nhất</span>
              <div className="flex items-center gap-1.5 text-neutral-700 font-mono text-[11px]">
                <Calendar className="w-3 h-3 text-neutral-400" />
                <span>
                  {user.updatedAt ? new Date(user.updatedAt).toLocaleString('vi-VN') : '—'}
                </span>
              </div>
            </div>

            {/* Security Status Notice */}
            <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">Bảo mật hệ thống</span>
              <div className="text-[11px] text-neutral-700">
                {user.enabled ? (
                  <span className="text-emerald-700 flex items-center gap-1">
                    <UserCheck className="w-3 h-3" /> Cho phép đăng nhập & API
                  </span>
                ) : (
                  <span className="text-red-700 flex items-center gap-1 font-medium">
                    <UserX className="w-3 h-3" /> Phiên làm việc đã bị thu hồi
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Audit Logs Trail Section */}
          <div className="border border-neutral-200 rounded-xl overflow-hidden bg-neutral-50/50">
            <div className="px-4 py-3 bg-neutral-100/70 border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-neutral-600" />
                <h5 className="font-mono text-xs font-semibold text-neutral-800 uppercase tracking-wider">
                  Nhật ký can thiệp Quản trị (Audit Trail)
                </h5>
              </div>
              <span className="text-[10px] font-mono text-neutral-500">
                {auditLogs.length} sự kiện
              </span>
            </div>

            <div className="p-3 max-h-48 overflow-y-auto space-y-2 text-xs">
              {isAuditLogsLoading ? (
                <div className="py-4 text-center text-neutral-400 font-mono text-[11px]">
                  Đang nạp nhật ký kiểm toán...
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="py-4 text-center text-neutral-400 font-mono text-[11px]">
                  Chưa ghi nhận thao tác can thiệp quản trị nào trên tài khoản này.
                </div>
              ) : (
                auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-lg bg-white border border-neutral-200 text-[11px] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-1.5 py-0.5 rounded font-mono font-semibold text-[9px] bg-neutral-900 text-white">
                        {log.action}
                      </span>
                      <span className="font-mono text-neutral-400 text-[10px]">
                        {new Date(log.createdAt).toLocaleString('vi-VN')}
                      </span>
                    </div>
                    <p className="text-neutral-800">{log.details}</p>
                    <div className="flex items-center justify-between text-[10px] text-neutral-400 font-mono">
                      <span>Bởi: {log.adminEmail}</span>
                      {log.ipAddress && <span>IP: {log.ipAddress}</span>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons in Modal - Footer */}
        <div className="border-t border-neutral-200 p-4 bg-neutral-50 flex flex-col sm:flex-row items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-neutral-200 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            Đóng
          </button>

          {/* Change Role Button */}
          <button
            type="button"
            onClick={() => onToggleRole(user)}
            disabled={isSelf || isRolePending}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border transition-colors ${
              isSelf
                ? 'opacity-40 cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400'
                : 'border-neutral-800 bg-neutral-900 text-white hover:bg-neutral-800 shadow-sm'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>{user.role === 'ADMIN' ? 'Hạ quyền xuống USER' : 'Nâng quyền lên ADMIN'}</span>
          </button>

          {/* Lock / Unlock Button */}
          <button
            type="button"
            onClick={() => onToggleStatus(user)}
            disabled={isSelf || isStatusPending}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border transition-colors ${
              isSelf
                ? 'opacity-40 cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400'
                : user.enabled
                ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            {user.enabled ? (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Khóa tài khoản</span>
              </>
            ) : (
              <>
                <Unlock className="w-3.5 h-3.5" />
                <span>Kích hoạt lại</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
