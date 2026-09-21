import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCvList } from '../features/cv/hooks/useCvList';
import { Button } from '../shared/ui/Button';
import { CreateCvModal } from '../features/cv/components/CreateCvModal';
import { CvDetailModal } from '../features/cv/components/CvDetailModal';
import { Plus, Edit2, Copy, Trash2, Globe, FileText, Eye } from 'lucide-react';
import { cn } from '../shared/lib/cn';
import { CvStatus } from '../types';
import { CreatePortfolioModal } from '../features/portfolio/components/CreatePortfolioModal';
import { LoadingSpinner } from '../shared/ui/LoadingSpinner';

import { notify } from '../shared/lib/notify';

export const CvListPage: React.FC = () => {
  const { t } = useTranslation();
  const { cvs, isLoading, isError, createCv, isCreating, deleteCv, cloneCv } = useCvList();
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

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    notify.confirm({
      title: t('cvList.deleteTitle', 'Xác nhận xóa hồ sơ CV'),
      description: t('cvList.confirmDelete', 'Bạn có chắc muốn xóa bản CV này không? Thao tác này không thể hoàn tác.'),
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

  const handleOpenPortfolio = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setPortfolioTargetCvId(id);
  };

  const getStatusColor = (status: CvStatus) => {
    switch (status) {
      case 'PUBLISHED': return 'bg-green-100 text-green-800';
      case 'ARCHIVED': return 'bg-gray-100 text-gray-800';
      case 'DRAFT': default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">{t('cvList.title', 'Hồ sơ CV của tôi')}</h1>
          <p className="text-gray-600">{t('cvList.subtitle', 'Quản lý các phiên bản CV ứng tuyển cho từng vị trí')}</p>
        </div>
        <Button 
          onClick={() => setIsCreateModalOpen(true)} 
          className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 self-start sm:self-auto px-5 py-2.5 shadow-sm font-medium"
        >
          <Plus size={18} /> {t('cvList.btnCreateNew', 'Tạo CV mới')}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" className="text-blue-600" />
        </div>
      ) : isError ? (
        <div className="text-center py-16 bg-white rounded-xl border border-red-200 p-8 shadow-sm">
          <div className="w-14 h-14 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
            !
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">{t('common.errorTitle', 'Không thể tải danh sách CV')}</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto text-sm">
            {t('common.errorDesc', 'Vui lòng kiểm tra lại kết nối mạng hoặc thử tải lại trang.')}
          </p>
          <Button 
            onClick={() => window.location.reload()} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 font-medium shadow-sm"
          >
            {t('common.retry', 'Thử lại')}
          </Button>
        </div>
      ) : !cvs || cvs.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-gray-200 p-8 shadow-sm">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">{t('cvList.emptyTitle', 'Chưa có Hồ sơ CV nào')}</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto text-sm">
            {t('cvList.emptyDesc', 'Bắt đầu tạo hồ sơ CV đầu tiên bằng trình soạn thảo chuẩn Word của Vitaezy')}
          </p>
          <Button 
            onClick={() => setIsCreateModalOpen(true)} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 font-medium shadow-sm flex items-center gap-2 mx-auto"
          >
            <Plus size={18} /> {t('cvList.btnCreateFirst', 'Tạo CV đầu tiên')}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cvs.map((cv) => (
            <div 
              key={cv.id} 
              onClick={() => setSelectedCvId(cv.id)}
              className="bg-white border rounded-xl shadow-xs hover:shadow-lg hover:border-blue-400/80 transition-all duration-200 p-6 flex flex-col h-full cursor-pointer group relative"
            >
              {/* Top Row: Title & Status */}
              <div className="flex justify-between items-start mb-3 gap-2">
                <h3 className="text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
                  {cv.title}
                </h3>
                <span className={cn('text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0', getStatusColor(cv.status))}>
                  {cv.status}
                </span>
              </div>
              
              {/* Target Position */}
              {cv.targetPosition ? (
                <div className="mb-4">
                  <span className="inline-flex items-center text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md line-clamp-1">
                    🎯 {cv.targetPosition}
                  </span>
                </div>
              ) : (
                <div className="mb-4">
                  <span className="text-xs text-gray-400 italic">Chưa xác định vị trí</span>
                </div>
              )}

              {/* Click hint badge */}
              <div className="mb-4 flex items-center gap-1 text-[11px] text-blue-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye size={13} />
                <span>Nhấp để xem chi tiết hồ sơ</span>
              </div>
              
              {/* Card Footer */}
              <div className="mt-auto pt-4 flex flex-col space-y-3">
                <div className="flex justify-between text-xs text-gray-500">
                  <span className="font-medium bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
                    {cv.sectionCount} Sections
                  </span>
                  <span>{t('cvList.lastUpdated', 'Cập nhật: ')}{new Date(cv.updatedAt).toLocaleDateString()}</span>
                </div>
                
                {/* Actions Toolbar */}
                <div className="flex justify-between items-center border-t border-gray-100 pt-3 gap-1">
                  <div className="flex items-center space-x-1">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={(e) => handleOpenPortfolio(cv.id, e)} 
                      className="px-2 text-blue-600 border-blue-200 hover:bg-blue-50 h-8"
                      title="Tạo trang Portfolio từ CV này"
                    >
                      <Globe size={14} />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={(e) => handleClone(cv.id, cv.title, e)} 
                      className="px-2 text-gray-600 hover:bg-gray-100 h-8" 
                      title="Nhân bản (Clone)"
                    >
                      <Copy size={14} />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={(e) => handleDelete(cv.id, e)} 
                      className="px-2 text-red-600 hover:text-red-700 hover:bg-red-50 h-8" 
                      title={t('common.delete', 'Xóa')}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <Button 
                      variant="outline"
                      size="sm" 
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCvId(cv.id);
                      }} 
                      className="px-2.5 text-xs text-slate-700 hover:text-blue-600 hover:border-blue-300 h-8 flex items-center gap-1"
                      title="Xem chi tiết"
                    >
                      <Eye size={14} />
                      <span className="hidden sm:inline">{t('cvList.btnViewDetails', 'Xem chi tiết')}</span>
                    </Button>
                    <Button 
                      size="sm" 
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/cvs/${cv.id}/edit`);
                      }} 
                      className="px-3 text-xs bg-blue-600 hover:bg-blue-700 text-white h-8 flex items-center gap-1 shadow-2xs font-medium"
                      title="Chỉnh sửa CV"
                    >
                      <Edit2 size={13} />
                      <span>{t('common.edit', 'Chỉnh sửa')}</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CV Detail Modal */}
      <CvDetailModal
        isOpen={!!selectedCvId}
        cvId={selectedCvId}
        onClose={() => setSelectedCvId(null)}
        onEditCv={(id) => navigate(`/cvs/${id}/edit`)}
        onOpenPortfolio={(id) => setPortfolioTargetCvId(id)}
      />

      <CreateCvModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreate}
        isSubmitting={isCreating}
      />

      <CreatePortfolioModal
        isOpen={!!portfolioTargetCvId}
        onClose={() => setPortfolioTargetCvId(null)}
        defaultCvId={portfolioTargetCvId || ''}
      />
    </div>
  );
};

