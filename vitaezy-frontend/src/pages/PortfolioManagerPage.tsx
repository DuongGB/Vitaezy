import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePortfolios, useUpdatePortfolio, useDeletePortfolio } from '../features/portfolio/hooks/usePortfolio';
import { useAuthStore } from '../features/auth/stores/authStore';
import { useGuestPortfolioStore } from '../features/portfolio/hooks/useGuestPortfolioStore';
import { Button } from '@/shared/ui/Button';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { Portfolio } from '@/types';
import { CreatePortfolioModal } from '../features/portfolio/components/CreatePortfolioModal';
import { 
  Globe, 
  Lock, 
  ExternalLink, 
  Copy, 
  Check, 
  Trash2, 
  Sliders, 
  Eye, 
  Plus, 
  Sparkles, 
  Calendar
} from 'lucide-react';
import { notify } from '@/shared/lib/notify';

export const PortfolioManagerPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const guestDraft = useGuestPortfolioStore();
  const hasGuestDraft = !isAuthenticated && guestDraft.hasDraft;

  const { data: portfolios = [], isLoading } = usePortfolios();
  const updatePortfolio = useUpdatePortfolio();
  const deletePortfolio = useDeletePortfolio();
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const handleTogglePublic = (portfolio: Portfolio) => {
    const willBePublic = !portfolio.isPublic;
    updatePortfolio.mutate(
      {
        id: portfolio.id,
        data: { isPublic: willBePublic },
      },
      {
        onSuccess: () => {
          notify.success(
            willBePublic
              ? t('portfolio.manager.toastPublicSuccess', 'Portfolio đã được đặt ở chế độ Công khai!')
              : t('portfolio.manager.toastPrivateSuccess', 'Đã chuyển Portfolio về chế độ Riêng tư!')
          );
        },
        onError: () => {
          notify.error(t('portfolio.manager.toastStatusError', 'Không thể cập nhật trạng thái công khai Portfolio!'));
        },
      }
    );
  };

  const handleDelete = (id: string, title: string) => {
    notify.confirm({
      title: t('portfolio.deleteTitle', 'Xác nhận xóa Portfolio'),
      description: t('portfolio.manager.deleteConfirmDesc', `Bạn có chắc chắn muốn xóa trang Portfolio "${title}" không? Hành động này không thể hoàn tác.`, { title }),
      confirmText: t('common.delete', 'Xóa vĩnh viễn'),
      cancelText: t('common.cancel', 'Hủy'),
      isDestructive: true,
      onConfirm: async () => {
        const toastId = notify.loading(t('portfolio.manager.deletingToast', 'Đang xóa portfolio...'));
        await new Promise<void>((resolve, reject) => {
          deletePortfolio.mutate(id, {
            onSuccess: () => {
              notify.success(t('portfolio.manager.deleteSuccessToast', 'Đã xóa portfolio thành công!'), { id: toastId });
              resolve();
            },
            onError: (err: any) => {
              notify.error(err?.response?.data?.message || t('common.errorOccurred', 'Lỗi khi xóa portfolio!'), { id: toastId });
              reject(err);
            },
          });
        });
      },
    });
  };

  const handleCopyLink = (slug: string) => {
    const url = `${window.location.origin}/p/${slug}`;
    navigator.clipboard.writeText(url);
    setCopiedSlug(slug);
    notify.success(t('portfolio.linkCopied', 'Đã sao chép liên kết vào bộ nhớ tạm!'));
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#111111] pb-24">
      
      {/* Editorial Hero Header */}
      <section className="pt-20 pb-12 sm:pt-24 sm:pb-16 border-b border-[#EAEAEA] bg-white">
        <div className="max-w-5xl mx-auto px-6 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] font-mono text-[#787774] bg-[#F7F6F3] border border-[#EAEAEA]">
            <Sparkles size={11} className="text-blue-600" />
            <span>[ 03. PORTFOLIO SHOWCASE & WEB PRESENCE ]</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif text-[#111111] leading-tight tracking-tight">
            {t('portfolio.title', 'Portfolio của tôi')}
          </h1>

          <p className="text-sm sm:text-base text-[#787774] max-w-2xl mx-auto leading-relaxed">
            {t('portfolio.subtitle', 'Quản lý, xuất bản và tùy biến giao diện website cá nhân trực tuyến từ các bản CV của bạn.')}
          </p>

          <div className="pt-2">
            <Button 
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-[#111111] hover:bg-[#2A2A2A] text-white px-6 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus size={15} />
              <span>{t('portfolio.btnCreate', 'Tạo Portfolio mới')}</span>
            </Button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <LoadingSpinner size="lg" className="text-[#111111]" />
            <p className="text-xs font-mono text-[#787774]">{t('portfolio.modal.loadingCvs', 'Đang tải danh sách portfolio của bạn...')}</p>
          </div>
        ) : !isAuthenticated ? (
          <div>
            {!hasGuestDraft ? (
              <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-[#EAEAEA] p-8 max-w-2xl mx-auto space-y-4">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto text-2xl shadow-2xs">
                  <Globe size={28} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 font-serif">
                  {t('portfolio.emptyTitle', 'Chưa có Portfolio nào')}
                </h3>
                <p className="text-gray-500 max-w-md mx-auto text-xs sm:text-sm leading-relaxed">
                  {t('portfolio.emptyDesc', 'Bạn có thể chọn một mẫu thiết kế hoặc tải lên CV để khởi tạo website cá nhân chuyên nghiệp ngay lập tức mà không cần đăng ký tài khoản trước!')}
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <Button 
                    onClick={() => setIsCreateModalOpen(true)} 
                    className="bg-[#111111] hover:bg-[#2A2A2A] text-white px-6 py-2.5 rounded-full text-xs font-semibold shadow-xs"
                  >
                    {t('portfolio.btnCreateFirst', '+ Tạo Portfolio đầu tiên')}
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => navigate('/templates')} 
                    className="border-[#CCCCCC] hover:bg-neutral-100 text-[#111111] px-5 py-2.5 rounded-full text-xs font-semibold"
                  >
                    {t('portfolio.manager.exploreTemplates', 'Khám phá mẫu thiết kế')}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border-2 border-dashed border-amber-300 p-6 hover:shadow-[0_12px_36px_-6px_rgba(0,0,0,0.06)] transition-all duration-200 flex flex-col justify-between group space-y-5 bg-gradient-to-b from-amber-50/30 to-white">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 font-semibold">
                            {t('portfolio.manager.guestDraftBadge', 'Bản nháp tạm (Chưa đăng nhập)')}
                          </span>
                          <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F7F6F3] text-[#787774] border border-[#EAEAEA]">
                            {guestDraft.template?.name || t('portfolio.manager.customTemplate', 'Mẫu tùy biến')}
                          </span>
                        </div>
                        <h2 className="text-lg font-bold text-gray-900 truncate font-serif group-hover:text-blue-600 transition-colors">
                          {guestDraft.themeConfig?.customName || t('portfolio.manager.yourDraft', 'Bản nháp Portfolio của bạn')}
                        </h2>
                        <p className="text-xs text-[#787774] truncate">
                          {guestDraft.themeConfig?.customPosition || t('portfolio.manager.noTitleSet', 'Chưa đặt chức danh nghề nghiệp')}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-900 flex items-center justify-between">
                      <span className="text-[11px] leading-relaxed">
                        {t('portfolio.manager.guestDraftNotice', 'Bản nháp này đang lưu trên trình duyệt của bạn. Hãy đăng nhập để lưu trữ vĩnh viễn và nhận liên kết web công khai!')}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F7F6F3] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => navigate('/portfolios/studio')}
                        className="bg-[#111111] hover:bg-[#2A2A2A] text-white px-4 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 shadow-2xs"
                      >
                        <Sliders size={13} />
                        <span>{t('portfolio.manager.continueEditing', 'Tiếp tục chỉnh sửa')}</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          sessionStorage.setItem('vitaezy_migrate_guest_portfolio', 'true');
                          navigate('/login');
                        }}
                        className="border-neutral-300 text-neutral-800 hover:bg-neutral-100 px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        <Sparkles size={13} className="text-amber-600" />
                        <span>{t('portfolio.manager.loginToSave', 'Đăng nhập để lưu')}</span>
                      </Button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        notify.confirm({
                          title: t('portfolio.manager.deleteDraftTitle', 'Xóa bản nháp Portfolio'),
                          description: t('portfolio.manager.deleteDraftDesc', 'Bạn có chắc chắn muốn xóa bản nháp Portfolio trên trình duyệt này không?'),
                          confirmText: t('portfolio.manager.deleteDraftConfirm', 'Xóa nháp'),
                          cancelText: t('common.cancel', 'Hủy'),
                          isDestructive: true,
                          onConfirm: () => {
                            guestDraft.resetDraft();
                            notify.success(t('portfolio.manager.deleteDraftSuccess', 'Đã xóa bản nháp Portfolio.'));
                          },
                        });
                      }}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      title={t('portfolio.manager.deleteDraftConfirm', 'Xóa bản nháp')}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            {portfolios?.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-[#EAEAEA] p-8 max-w-2xl mx-auto space-y-4">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto text-2xl shadow-2xs">
                  <Globe size={28} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 font-serif">
                  {t('portfolio.emptyTitle', 'Chưa có Portfolio nào')}
                </h3>
                <p className="text-gray-500 max-w-md mx-auto text-xs sm:text-sm leading-relaxed">
                  {t('portfolio.emptyDesc', 'Bạn có thể xuất bản một trang web portfolio chuyên nghiệp bằng cách liên kết với bất kỳ bản CV nào bạn đã tạo.')}
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <Button 
                    onClick={() => setIsCreateModalOpen(true)} 
                    className="bg-[#111111] hover:bg-[#2A2A2A] text-white px-6 py-2.5 rounded-full text-xs font-semibold shadow-xs"
                  >
                    {t('portfolio.btnCreateFirst', '+ Tạo Portfolio đầu tiên')}
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => navigate('/templates')} 
                    className="border-[#CCCCCC] hover:bg-neutral-100 text-[#111111] px-5 py-2.5 rounded-full text-xs font-semibold"
                  >
                    {t('portfolio.manager.exploreTemplates', 'Khám phá mẫu thiết kế')}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {portfolios?.map((portfolio: Portfolio) => {
                  const isCopied = copiedSlug === portfolio.slug;

                  return (
                    <div 
                      key={portfolio.id} 
                      className="bg-white rounded-2xl border border-[#EAEAEA] p-6 hover:border-[#CCCCCC] hover:shadow-[0_12px_36px_-6px_rgba(0,0,0,0.06)] transition-all duration-200 flex flex-col justify-between group space-y-5"
                    >
                      {/* Card Header: Title + Template Tag + Public Toggle */}
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F7F6F3] text-[#787774] border border-[#EAEAEA]">
                                {portfolio.templateName || 'Minimalist Pro'}
                              </span>
                            </div>
                            <h2 className="text-lg font-bold text-gray-900 truncate font-serif group-hover:text-blue-600 transition-colors">
                              {portfolio.cvTitle}
                            </h2>
                          </div>

                          {/* Visibility Pill Switch */}
                          <button 
                            type="button"
                            onClick={() => handleTogglePublic(portfolio)}
                            className={`px-3 py-1 text-xs font-medium rounded-full flex items-center gap-1.5 transition-all shrink-0 ${
                              portfolio.isPublic 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100' 
                                : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
                            }`}
                            title={t('portfolio.manager.togglePublicTitle', 'Bấm để chuyển đổi trạng thái Công khai / Riêng tư')}
                          >
                            {portfolio.isPublic ? (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                <span>{t('portfolio.statusPublic', 'Công khai')}</span>
                              </>
                            ) : (
                              <>
                                <Lock size={11} />
                                <span>{t('portfolio.statusPrivate', 'Riêng tư')}</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Interactive URL Chip */}
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7F6F3] border border-[#EAEAEA] text-xs font-mono">
                          <div className="flex items-center gap-2 min-w-0 pr-2">
                            <Globe size={13} className="text-blue-600 shrink-0" />
                            <a 
                              href={`/p/${portfolio.slug}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-gray-700 hover:text-blue-600 truncate hover:underline"
                            >
                              vitaezy.com/p/{portfolio.slug}
                            </a>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopyLink(portfolio.slug)}
                              className="p-1 hover:bg-white rounded text-gray-500 hover:text-gray-900 transition-colors"
                              title={t('portfolio.copyLink', 'Sao chép liên kết')}
                            >
                              {isCopied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                            </button>
                            <a
                              href={`/p/${portfolio.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 hover:bg-white rounded text-gray-500 hover:text-gray-900 transition-colors"
                              title={t('portfolio.openNewTab', 'Mở tab mới')}
                            >
                              <ExternalLink size={13} />
                            </a>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer: Metadata & Actions */}
                      <div className="pt-3 border-t border-[#F7F6F3] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3 text-[#787774] text-[11px] font-mono">
                          <span className="flex items-center gap-1">
                            <Eye size={12} />
                            <span>{portfolio.viewCount} {t('portfolio.views', 'views')}</span>
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />
                            <span>{new Date(portfolio.createdAt).toLocaleDateString()}</span>
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button 
                            size="sm" 
                            onClick={() => navigate(`/portfolios/${portfolio.id}/edit`)}
                            className="bg-[#111111] hover:bg-[#2A2A2A] text-white text-xs px-3.5 py-1.5 rounded-xl font-medium flex items-center gap-1.5 shadow-2xs"
                          >
                            <Sliders size={13} />
                            <span>{t('portfolio.btnEdit', 'Chỉnh sửa Portfolio')}</span>
                          </Button>

                          <button 
                            type="button"
                            onClick={() => handleDelete(portfolio.id, portfolio.cvTitle || portfolio.slug || 'Portfolio')}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                            title={t('portfolio.deleteTitle', 'Xóa portfolio')}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal tạo Portfolio mới */}
      <CreatePortfolioModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />
    </div>
  );
};
