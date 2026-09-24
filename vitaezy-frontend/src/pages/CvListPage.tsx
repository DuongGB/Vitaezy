import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCvList } from '../features/cv/hooks/useCvList';
import { usePortfolios } from '../features/portfolio/hooks/usePortfolio';
import { Button } from '../shared/ui/Button';
import { CreateCvModal } from '../features/cv/components/CreateCvModal';
import { CvDetailModal } from '../features/cv/components/CvDetailModal';
import { 
  Plus, 
  Copy, 
  Trash2, 
  Globe, 
  FileText, 
  Eye, 
  Calendar, 
  Sparkles, 
  Sliders, 
  Layers
} from 'lucide-react';
import { CvStatus } from '../types';
import { CreatePortfolioModal } from '../features/portfolio/components/CreatePortfolioModal';
import { LoadingSpinner } from '../shared/ui/LoadingSpinner';
import { notify } from '../shared/lib/notify';

export const CvListPage: React.FC = () => {
  const { t } = useTranslation();
  const { cvs, isLoading, isError, createCv, isCreating, deleteCv, cloneCv } = useCvList();
  const { data: portfolios = [] } = usePortfolios();
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedCvId, setSelectedCvId] = useState<string | null>(null);
  const [portfolioTargetCvId, setPortfolioTargetCvId] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleCreate = (data: { title: string; targetPosition: string }) => {
    const toastId = notify.loading('Đang khởi tạo hồ sơ CV mới...');
    createCv(data, {
      onSuccess: (res) => {
        setIsCreateModalOpen(false);
        notify.success('Tạo CV thành công! Đang chuyển đến trình soạn thảo...', { id: toastId });
        if (res.data?.id) {
          navigate(`/cvs/${res.data.id}/edit`);
        }
      },
      onError: (err: any) => {
        notify.error(err?.response?.data?.message || 'Không thể tạo CV. Vui lòng thử lại!', { id: toastId });
      },
    });
  };

  const handleDelete = (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    notify.confirm({
      title: t('cvList.deleteTitle', 'Xác nhận xóa hồ sơ CV'),
      description: `Bạn có chắc muốn xóa bản CV "${title}" không? Thao tác này không thể hoàn tác.`,
      confirmText: t('common.delete', 'Xóa vĩnh viễn'),
      cancelText: t('common.cancel', 'Hủy'),
      isDestructive: true,
      onConfirm: async () => {
        const toastId = notify.loading('Đang xóa bản CV...');
        await new Promise<void>((resolve, reject) => {
          deleteCv(id, {
            onSuccess: () => {
              notify.success(t('cvList.deleteSuccess', 'Đã xóa bản CV thành công!'), { id: toastId });
              resolve();
            },
            onError: (err: any) => {
              notify.error(err?.response?.data?.message || 'Lỗi khi xóa bản CV!', { id: toastId });
              reject(err);
            },
          });
        });
      },
    });
  };

  const handleClone = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    notify.prompt({
      title: t('cvList.cloneTitle', 'Nhân bản (Clone) hồ sơ CV'),
      description: t('cvList.cloneDesc', 'Nhập tiêu đề cho bản CV sao chép mới:'),
      defaultValue: `${currentTitle} (Bản sao)`,
      placeholder: 'Tiêu đề CV mới...',
      confirmText: t('cvList.cloneBtn', 'Nhân bản ngay'),
      cancelText: t('common.cancel', 'Hủy'),
      onConfirm: async (newTitle: string) => {
        const toastId = notify.loading('Đang nhân bản hồ sơ CV...');
        await new Promise<void>((resolve, reject) => {
          cloneCv(
            { cvId: id, title: newTitle },
            {
              onSuccess: () => {
                notify.success(t('cvList.cloneSuccess', 'Đã nhân bản CV thành công!'), { id: toastId });
                resolve();
              },
              onError: (err: any) => {
                notify.error(err?.response?.data?.message || 'Lỗi khi nhân bản CV!', { id: toastId });
                reject(err);
              },
            }
          );
        });
      },
    });
  };

  const handleOpenPortfolio = (cvId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const existing = portfolios.find((p) => p.cvId === cvId);
    if (existing) {
      navigate(`/portfolios/${existing.id}/edit`);
    } else {
      setPortfolioTargetCvId(cvId);
    }
  };

  const getStatusBadge = (status: CvStatus) => {
    switch (status) {
      case 'PUBLISHED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>PUBLISHED</span>
          </span>
        );
      case 'ARCHIVED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
            <span>ARCHIVED</span>
          </span>
        );
      case 'DRAFT':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>DRAFT</span>
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#111111] pb-24">
      
      {/* Editorial Hero Header (Matching Portfolio UI) */}
      <section className="pt-20 pb-12 sm:pt-24 sm:pb-16 border-b border-[#EAEAEA] bg-white">
        <div className="max-w-5xl mx-auto px-6 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] font-mono text-[#787774] bg-[#F7F6F3] border border-[#EAEAEA]">
            <Sparkles size={11} className="text-blue-600" />
            <span>[ 01. CURATED CV DOSSIER & ARCHITECTURE ]</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif text-[#111111] leading-tight tracking-tight">
            {t('cvList.title', 'Hồ sơ CV của tôi')}
          </h1>

          <p className="text-sm sm:text-base text-[#787774] max-w-2xl mx-auto leading-relaxed">
            {t('cvList.subtitle', 'Quản lý, tối ưu hoá và tùy chỉnh các bản CV chuẩn mực cho từng vị trí nghề nghiệp.')}
          </p>

          <div className="pt-2">
            <Button 
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-[#111111] hover:bg-[#2A2A2A] text-white px-6 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus size={15} />
              <span>{t('cvList.btnCreateNew', 'Tạo CV mới')}</span>
            </Button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <LoadingSpinner size="lg" className="text-[#111111]" />
            <p className="text-xs font-mono text-[#787774]">{t('common.loading', 'Đang tải...')}</p>
          </div>
        ) : isError ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-red-200 p-8 max-w-xl mx-auto shadow-xs">
            <div className="w-14 h-14 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-xl font-bold">
              !
            </div>
            <h3 className="text-lg font-bold text-gray-900 font-serif mb-1">
              {t('common.errorTitle', 'Không thể tải danh sách CV')}
            </h3>
            <p className="text-gray-500 mb-6 text-xs sm:text-sm leading-relaxed">
              {t('common.errorDesc', 'Vui lòng kiểm tra lại kết nối mạng hoặc thử tải lại trang.')}
            </p>
            <Button 
              onClick={() => window.location.reload()} 
              className="bg-[#111111] hover:bg-[#2A2A2A] text-white px-6 py-2 rounded-full text-xs font-semibold shadow-xs"
            >
              {t('common.retry', 'Thử lại')}
            </Button>
          </div>
        ) : !cvs || cvs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-[#EAEAEA] p-8 max-w-2xl mx-auto space-y-4">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto text-2xl shadow-2xs">
              <FileText size={28} />
            </div>
            <h3 className="text-lg font-bold text-gray-900 font-serif">
              {t('cvList.emptyTitle', 'Chưa có Hồ sơ CV nào')}
            </h3>
            <p className="text-gray-500 max-w-md mx-auto text-xs sm:text-sm leading-relaxed">
              {t('cvList.emptyDesc', 'Bắt đầu tạo hồ sơ CV đầu tiên bằng trình soạn thảo chuẩn Word của Vitaezy')}
            </p>
            <div className="pt-2">
              <Button 
                onClick={() => setIsCreateModalOpen(true)} 
                className="bg-[#111111] hover:bg-[#2A2A2A] text-white px-6 py-2.5 rounded-full text-xs font-semibold shadow-xs"
              >
                {t('cvList.btnCreateFirst', '+ Tạo CV đầu tiên')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cvs.map((cv) => {
              const linkedPortfolio = portfolios.find((p) => p.cvId === cv.id);

              return (
                <div 
                  key={cv.id} 
                  onClick={() => setSelectedCvId(cv.id)}
                  className="bg-white rounded-2xl border border-[#EAEAEA] p-6 hover:border-[#CCCCCC] hover:shadow-[0_12px_36px_-6px_rgba(0,0,0,0.06)] transition-all duration-200 flex flex-col justify-between group space-y-5 cursor-pointer relative"
                >
                  {/* Card Header: Section count pill + Status + Title + Target position */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F7F6F3] text-[#787774] border border-[#EAEAEA] flex items-center gap-1">
                        <Layers size={11} className="text-gray-400" />
                        <span>{t('cvList.sectionCount', { count: cv.sectionCount, defaultValue: `${cv.sectionCount} khối nội dung` })}</span>
                      </span>

                      {getStatusBadge(cv.status)}
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-gray-900 truncate font-serif group-hover:text-blue-600 transition-colors">
                        {cv.title}
                      </h2>

                      {/* Target Position Chip */}
                      <div className="mt-2 min-h-[26px] flex items-center">
                        {cv.targetPosition ? (
                          <span className="inline-flex items-center text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-lg truncate max-w-full">
                            🎯 {cv.targetPosition}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400 italic">
                            {t('cvList.noTargetPosition', 'Chưa đặt vị trí mục tiêu')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Middle: Linked Portfolio Status Indicator */}
                  <div className="p-2.5 rounded-xl bg-[#F7F6F3] border border-[#EAEAEA] text-xs font-mono flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <Globe size={13} className={linkedPortfolio ? "text-emerald-600 shrink-0" : "text-gray-400 shrink-0"} />
                      <span className="truncate text-[11px] text-gray-600">
                        {linkedPortfolio ? `p/${linkedPortfolio.slug}` : t('cvList.noPortfolio', 'Chưa gắn trang Portfolio')}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleOpenPortfolio(cv.id, e)}
                      className="text-[11px] text-blue-600 hover:text-blue-800 font-sans font-semibold shrink-0 transition-colors"
                    >
                      {linkedPortfolio ? t('cvList.openWeb', 'Mở web') : t('cvList.createWeb', '+ Tạo web')}
                    </button>
                  </div>

                  {/* Card Footer: Metadata & Actions */}
                  <div className="pt-3 border-t border-[#F7F6F3] flex flex-col space-y-3">
                    <div className="flex items-center justify-between text-[#787774] text-[11px] font-mono">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        <span>{new Date(cv.updatedAt).toLocaleDateString()}</span>
                      </span>

                      <span className="text-[11px] text-gray-400 group-hover:text-blue-600 transition-colors flex items-center gap-1 font-sans">
                        <Eye size={12} />
                        <span>{t('cvList.btnViewDetails', 'Xem chi tiết')}</span>
                      </span>
                    </div>

                    {/* Action Buttons Toolbar */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      {/* Secondary Actions */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => handleClone(cv.id, cv.title, e)}
                          className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors"
                          title="Nhân bản (Clone) CV"
                        >
                          <Copy size={14} />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleDelete(cv.id, cv.title, e)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                          title="Xóa hồ sơ CV"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {/* Primary Action: Go to CV Studio */}
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/cvs/${cv.id}/edit`);
                        }}
                        className="bg-[#111111] hover:bg-[#2A2A2A] text-white text-xs px-3.5 py-1.5 rounded-xl font-medium flex items-center gap-1.5 shadow-2xs"
                      >
                        <Sliders size={13} />
                        <span>{t('cvList.btnEdit', 'Chỉnh sửa')}</span>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* CV Detail Modal */}
      <CvDetailModal
        isOpen={!!selectedCvId}
        cvId={selectedCvId}
        onClose={() => setSelectedCvId(null)}
        onEditCv={(id) => navigate(`/cvs/${id}/edit`)}
        onOpenPortfolio={(id) => handleOpenPortfolio(id)}
      />

      {/* Create CV Modal */}
      <CreateCvModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreate}
        isSubmitting={isCreating}
      />

      {/* Create Portfolio Modal */}
      <CreatePortfolioModal
        isOpen={!!portfolioTargetCvId}
        onClose={() => setPortfolioTargetCvId(null)}
        defaultCvId={portfolioTargetCvId || ''}
      />
    </div>
  );
};
