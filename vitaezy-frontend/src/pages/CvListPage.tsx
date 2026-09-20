import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCvList } from '../features/cv/hooks/useCvList';
import { Button } from '../shared/ui/Button';
import { CreateCvModal } from '../features/cv/components/CreateCvModal';
import { Plus, Edit2, Copy, Trash2, Globe, FileText } from 'lucide-react';
import { cn } from '../shared/lib/cn';
import { CvStatus } from '../types';
import { CreatePortfolioModal } from '../features/portfolio/components/CreatePortfolioModal';
import { LoadingSpinner } from '../shared/ui/LoadingSpinner';

export const CvListPage: React.FC = () => {
  const { t } = useTranslation();
  const { cvs, isLoading, isError, createCv, isCreating, deleteCv, cloneCv } = useCvList();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [portfolioTargetCvId, setPortfolioTargetCvId] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleCreate = (data: { title: string; targetPosition: string }) => {
    createCv(data, {
      onSuccess: (res) => {
        setIsCreateModalOpen(false);
        if (res.data?.id) {
          navigate(`/cvs/${res.data.id}/edit`);
        }
      },
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm(t('cvList.confirmDelete', 'Bạn có chắc muốn xóa bản CV này không?'))) {
      deleteCv(id);
    }
  };

  const handleClone = (id: string, currentTitle: string) => {
    const newTitle = prompt('Enter new CV title:', `${currentTitle} (Copy)`);
    if (newTitle) {
      cloneCv({ cvId: id, title: newTitle });
    }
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
            <div key={cv.id} className="bg-white border rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-semibold text-gray-900 line-clamp-1">{cv.title}</h3>
                <span className={cn('text-xs font-medium px-2.5 py-0.5 rounded', getStatusColor(cv.status))}>
                  {cv.status}
                </span>
              </div>
              
              {cv.targetPosition && (
                <p className="text-gray-600 text-sm mb-4 line-clamp-1">Target: {cv.targetPosition}</p>
              )}
              
              <div className="mt-auto pt-4 flex flex-col space-y-4">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{cv.sectionCount} Sections</span>
                  <span>{t('cvList.lastUpdated', 'Cập nhật: ')}{new Date(cv.updatedAt).toLocaleDateString()}</span>
                </div>
                
                <div className="flex justify-end space-x-2 border-t pt-4">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setPortfolioTargetCvId(cv.id)} 
                    className="px-2.5 text-blue-600 border-blue-200 hover:bg-blue-50 flex items-center gap-1"
                    title="Tạo trang Portfolio từ CV này"
                  >
                    <Globe size={15} /> <span className="text-xs hidden sm:inline">Portfolio</span>
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleClone(cv.id, cv.title)} className="px-2" title="Clone">
                    <Copy size={16} />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(cv.id)} className="px-2 text-red-600 hover:text-red-700 hover:bg-red-50" title={t('common.delete', 'Xóa')}>
                    <Trash2 size={16} />
                  </Button>
                  <Button size="sm" onClick={() => navigate(`/cvs/${cv.id}/edit`)} className="px-4 flex items-center">
                    <Edit2 size={16} className="mr-2" /> {t('common.edit', 'Chỉnh sửa')}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
