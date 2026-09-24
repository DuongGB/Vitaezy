import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../features/auth/hooks/useAuth';
import { Button } from '../shared/ui/Button';
import { useNavigate } from 'react-router-dom';
import { FileText, Briefcase, Download, Plus, User as UserIcon } from 'lucide-react';
import { CreatePortfolioModal } from '../features/portfolio/components/CreatePortfolioModal';

export const DashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isCreatePortfolioModalOpen, setIsCreatePortfolioModalOpen] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl shadow-xl text-white p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center space-x-5">
            {user?.avatarUrl ? (
              <img className="h-20 w-20 rounded-full border-4 border-white/30 shadow-md object-cover" src={user.avatarUrl} alt="User Avatar" />
            ) : (
              <div className="h-20 w-20 rounded-full bg-white/20 border-4 border-white/30 flex items-center justify-center text-3xl font-bold">
                {user?.name?.[0]?.toUpperCase() || <UserIcon className="w-8 h-8" />}
              </div>
            )}
            <div>
              <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/20 text-white mb-2">
                {user?.provider || 'Vitaezy Member'}
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight">
                {t('dashboard.welcome', { name: user?.name || 'Bạn', defaultValue: `Xin chào, ${user?.name || 'Bạn'}!` })}
              </h1>
              <p className="text-blue-100 text-sm mt-1">
                {user?.email}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={() => navigate('/')}
              variant="outline"
              className="bg-white/10 hover:bg-white/20 text-white border-white/30"
            >
              {t('dashboard.btnStudio', 'Vào Studio Soạn Thảo')}
            </Button>
            <Button
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              variant="outline"
              className="bg-white/10 hover:bg-white/20 text-white border-white/30"
            >
              {t('dashboard.btnLogout', 'Đăng xuất')}
            </Button>
          </div>
        </div>
      </div>

      {/* Dashboard Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all group flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <FileText className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">{t('dashboard.cardCvTitle', 'Quản lý Hồ sơ CV')}</h2>
            <p className="text-gray-600 mb-6 text-sm">
              {t('dashboard.cardCvDesc', 'Tạo, chỉnh sửa và quản lý nhiều phiên bản CV được cá nhân hóa cho từng vị trí ứng tuyển.')}
            </p>
          </div>
          <div className="space-y-2">
            <Button className="w-full flex items-center justify-center gap-2" onClick={() => navigate('/cvs')}>
              <Plus className="w-4 h-4" /> {t('dashboard.btnCvList', 'Danh sách CV của tôi')}
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all group flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Briefcase className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">{t('dashboard.cardPortfolioTitle', 'Trang Portfolio Cá nhân')}</h2>
            <p className="text-gray-600 mb-6 text-sm">
              {t('dashboard.cardPortfolioDesc', 'Xuất bản trang portfolio trực tuyến với đường link public riêng biệt và giao diện chuyên nghiệp.')}
            </p>
          </div>
          <div className="space-y-2">
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2" onClick={() => setIsCreatePortfolioModalOpen(true)}>
              <Plus className="w-4 h-4" /> {t('portfolio.btnCreate', 'Tạo Portfolio mới')}
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button className="w-full" variant="outline" size="sm" onClick={() => navigate('/portfolios')}>
                {t('dashboard.btnPortfolio', 'Quản lý')}
              </Button>
              <Button className="w-full" variant="outline" size="sm" onClick={() => navigate('/templates')}>
                {t('dashboard.btnTemplates', 'Mẫu đẹp')}
              </Button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all group flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Download className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">{t('dashboard.cardHistoryTitle', 'Lịch sử & Xuất tệp')}</h2>
            <p className="text-gray-600 mb-6 text-sm">
              {t('dashboard.cardHistoryDesc', 'Theo dõi lịch sử xuất file PDF chất lượng cao, file JSON Resume và sao lưu dữ liệu.')}
            </p>
          </div>
          <div className="space-y-2">
            <Button className="w-full" variant="outline" onClick={() => navigate('/exports')}>
              {t('common.preview', 'Xem Lịch sử Xuất')}
            </Button>
          </div>
        </div>
      </div>

      <CreatePortfolioModal
        isOpen={isCreatePortfolioModalOpen}
        onClose={() => setIsCreatePortfolioModalOpen(false)}
      />
    </div>
  );
};
