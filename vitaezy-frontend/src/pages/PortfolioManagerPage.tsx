import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePortfolios, useUpdatePortfolio, useDeletePortfolio } from '../features/portfolio/hooks/usePortfolio';
import { Button } from '@/shared/ui/Button';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { Portfolio } from '@/types';
import { CreatePortfolioModal } from '../features/portfolio/components/CreatePortfolioModal';

import { notify } from '@/shared/lib/notify';

export const PortfolioManagerPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: portfolios, isLoading } = usePortfolios();
  const updatePortfolio = useUpdatePortfolio();
  const deletePortfolio = useDeletePortfolio();
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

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
              ? 'Portfolio đã được đặt ở chế độ Công khai!'
              : 'Đã chuyển Portfolio về chế độ Riêng tư!'
          );
        },
        onError: () => {
          notify.error('Không thể cập nhật trạng thái công khai Portfolio!');
        },
      }
    );
  };

  const handleDelete = (id: string) => {
    notify.confirm({
      title: t('portfolio.deleteTitle', 'Xác nhận xóa Portfolio'),
      description: t('portfolio.confirmDelete', 'Bạn có chắc chắn muốn xóa portfolio này không?'),
      confirmText: t('common.delete', 'Xóa vĩnh viễn'),
      cancelText: t('common.cancel', 'Hủy'),
      isDestructive: true,
      onConfirm: async () => {
        const toastId = notify.loading('Đang xóa portfolio...');
        await new Promise<void>((resolve, reject) => {
          deletePortfolio.mutate(id, {
            onSuccess: () => {
              notify.success('Đã xóa portfolio thành công!', { id: toastId });
              resolve();
            },
            onError: (err: any) => {
              notify.error(err?.response?.data?.message || 'Lỗi khi xóa portfolio!', { id: toastId });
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
    notify.success(t('portfolio.linkCopied', 'Đã sao chép liên kết vào bộ nhớ tạm!'));
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">{t('portfolio.title', 'Portfolio của tôi')}</h1>
          <p className="text-gray-600">{t('portfolio.subtitle', 'Quản lý và thiết kế trang portfolio cá nhân từ các bản CV')}</p>
        </div>
        <Button 
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 self-start sm:self-auto px-5 py-2.5 shadow-sm"
        >
          <span className="text-base font-bold">+</span> {t('portfolio.btnCreate', 'Tạo Portfolio mới')}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="space-y-6">
          {portfolios?.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-gray-200 p-8 shadow-sm">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                🌐
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">{t('portfolio.emptyTitle', 'Chưa có Portfolio nào')}</h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto text-sm">
                {t('portfolio.emptyDesc', 'Bạn có thể tạo trang web portfolio trực tuyến bằng cách liên kết với bất kỳ bản CV nào bạn đã tạo.')}
              </p>
              <Button 
                onClick={() => setIsCreateModalOpen(true)} 
                className="bg-blue-600 hover:bg-blue-700 text-white px-6"
              >
                {t('portfolio.btnCreateFirst', '+ Tạo Portfolio đầu tiên')}
              </Button>
            </div>
          ) : (
            portfolios?.map((portfolio: Portfolio) => (
              <div key={portfolio.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">
                      {portfolio.cvTitle} <span className="text-gray-400 font-normal text-sm">({portfolio.templateName})</span>
                    </h2>
                    <div className="flex items-center gap-3 text-sm">
                      <a 
                        href={`/p/${portfolio.slug}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center gap-1"
                      >
                        vitaezy.com/p/{portfolio.slug}
                      </a>
                      <span className="text-gray-300">|</span>
                      <span className="text-gray-500">{portfolio.viewCount} {t('portfolio.views', 'views')}</span>
                      <span className="text-gray-300">|</span>
                      <span className="text-gray-500">{t('portfolio.created', 'Ngày tạo')}: {new Date(portfolio.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleTogglePublic(portfolio)}
                      className={`px-3 py-1 text-xs font-medium rounded-full ${portfolio.isPublic ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}
                    >
                      {portfolio.isPublic ? t('portfolio.statusPublic', 'Công khai') : t('portfolio.statusPrivate', 'Riêng tư')}
                    </button>
                    <Button variant="outline" size="sm" onClick={() => handleCopyLink(portfolio.slug)}>
                      {t('portfolio.copyLink', 'Copy Link')}
                    </Button>
                    <Button 
                      size="sm" 
                      onClick={() => navigate(`/portfolios/${portfolio.id}/edit`)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-medium"
                    >
                      {t('portfolio.btnEdit', 'Chỉnh sửa Portfolio')}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(portfolio.id)} className="text-red-600 border-red-200 hover:bg-red-50">
                      {t('common.delete', 'Xóa')}
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <CreatePortfolioModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />
    </div>
  );
};
