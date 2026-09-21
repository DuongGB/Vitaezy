import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePortfolioDetail, useUpdatePortfolio } from '../features/portfolio/hooks/usePortfolio';
import { useTemplates } from '../features/portfolio/hooks/useTemplates';
import { PortfolioSettingsSidebar } from '../features/portfolio/components/PortfolioSettingsSidebar';
import { PortfolioLivePreview } from '../features/portfolio/components/PortfolioLivePreview';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { Button } from '@/shared/ui/Button';
import { ArrowLeft, ExternalLink, Globe, Lock, Copy, Check } from 'lucide-react';
import { ThemeConfig } from '@/types';
import { useAuthStore } from '../features/auth/stores/authStore';
import { notify } from '@/shared/lib/notify';

const defaultThemeConfig: ThemeConfig = {
  primaryColor: '#2563eb',
  secondaryColor: '#06b6d4',
  backgroundColor: '#ffffff',
  textColor: '#1f2937',
  fontFamily: "'Inter', sans-serif",
  headingFontFamily: "'Inter', sans-serif",
  fontSize: 'medium',
};

export const PortfolioEditorPage: React.FC = () => {
  const { t } = useTranslation();
  const { portfolioId } = useParams<{ portfolioId: string }>();
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);

  const { data: portfolio, isLoading, isError } = usePortfolioDetail(portfolioId || '');
  const { data: templates = [] } = useTemplates();
  const updatePortfolioMutation = useUpdatePortfolio();

  // Local editor states
  const [localTheme, setLocalTheme] = useState<ThemeConfig>(defaultThemeConfig);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [localSlug, setLocalSlug] = useState<string>('');
  const [isPublic, setIsPublic] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (portfolio) {
      if (portfolio.themeConfig && Object.keys(portfolio.themeConfig).length > 0) {
        setLocalTheme({
          ...defaultThemeConfig,
          ...portfolio.themeConfig,
        });
      }
      setSelectedTemplateId(portfolio.templateId || (portfolio.template ? portfolio.template.id : ''));
      setLocalSlug(portfolio.slug || '');
      setIsPublic(portfolio.isPublic || false);
    }
  }, [portfolio]);

  const handleThemeChange = (newTheme: ThemeConfig) => {
    setLocalTheme(newTheme);
    setIsDirty(true);
  };

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId);
    setIsDirty(true);
  };

  const handleSlugChange = (slug: string) => {
    setLocalSlug(slug);
    setIsDirty(true);
  };

  const handlePublicToggle = (pub: boolean) => {
    setIsPublic(pub);
    setIsDirty(true);
  };

  const handleSave = async () => {
    if (!portfolioId) return;
    const toastId = notify.loading('Đang lưu thay đổi thiết kế Portfolio...');
    try {
      await updatePortfolioMutation.mutateAsync({
        id: portfolioId,
        data: {
          themeConfig: localTheme,
          templateId: selectedTemplateId || undefined,
          slug: localSlug || undefined,
          isPublic,
        },
      });
      setIsDirty(false);
      notify.success('Đã lưu thiết kế Portfolio thành công!', { id: toastId });
    } catch (err: any) {
      console.error('Lỗi khi lưu portfolio:', err);
      notify.error('Lỗi khi lưu portfolio: ' + (err?.message || 'Vui lòng thử lại'), { id: toastId });
    }
  };

  const handleCopyLink = () => {
    if (!localSlug) return;
    const url = `${window.location.origin}/p/${localSlug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    notify.success('Đã sao chép liên kết Portfolio vào bộ nhớ tạm!');
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner />
      </div>
    );
  }

  if (isError || !portfolio) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{t('portfolio.editor.notFound', 'Không tìm thấy Portfolio')}</h2>
        <p className="text-gray-500 mb-6">{t('portfolio.editor.notFoundDesc', 'Portfolio này không tồn tại hoặc bạn không có quyền truy cập.')}</p>
        <Button onClick={() => navigate('/portfolios')}>{t('portfolio.editor.backToList', 'Quay lại danh sách')}</Button>
      </div>
    );
  }

  // Determine current active template for preview
  const currentTemplate =
    templates.find((t) => t.id === selectedTemplateId) ||
    portfolio.template ||
    templates[0] || {
      id: 'default',
      name: 'Standard',
      category: 'TECH',
      description: 'Default Template',
      thumbnailUrl: null,
      layoutConfig: {},
      isDefault: true,
    };

  return (
    <div className="h-screen flex flex-col bg-gray-100 overflow-hidden">
      {/* Topbar */}
      <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between z-20 shadow-sm flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/portfolios')}
            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
            title={t('portfolio.editor.backToList', 'Quay lại danh sách Portfolio')}
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-gray-900 leading-none">
                {portfolio.cv?.title || portfolio.cvTitle || t('portfolio.editor.title', 'Trình chỉnh sửa Portfolio')}
              </h1>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  isPublic ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'
                }`}
              >
                {isPublic ? <Globe size={12} /> : <Lock size={12} />}
                {isPublic ? t('portfolio.statusPublic', 'Công khai') : t('portfolio.statusPrivate', 'Riêng tư')}
              </span>
              {isDirty && (
                <span className="text-xs text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  {t('portfolio.editor.unsavedChanges', 'Chưa lưu thay đổi')}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1 font-mono">
              /p/{localSlug || portfolio.slug}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyLink}
            className="flex items-center gap-1.5"
          >
            {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
            {copied ? t('portfolio.linkCopied', 'Đã chép link') : t('portfolio.copyLink', 'Sao chép link')}
          </Button>

          <a
            href={`/p/${localSlug || portfolio.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            <ExternalLink size={14} /> {t('portfolio.editor.openLive', 'Mở trang xem thực tế')}
          </a>

          <Button
            size="sm"
            onClick={handleSave}
            isLoading={updatePortfolioMutation.isPending}
            className="px-5"
          >
            {t('portfolio.editor.btnSave', 'Lưu thay đổi')}
          </Button>
        </div>
      </header>

      {/* Main Split Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Controls */}
        <PortfolioSettingsSidebar
          themeConfig={localTheme}
          onThemeChange={handleThemeChange}
          selectedTemplateId={selectedTemplateId}
          onTemplateSelect={handleTemplateSelect}
          templates={templates}
          slug={localSlug}
          onSlugChange={handleSlugChange}
          isPublic={isPublic}
          onPublicToggle={handlePublicToggle}
          cvId={portfolio.cvId}
          onSave={handleSave}
          isSaving={updatePortfolioMutation.isPending}
        />

        {/* Live Preview Viewport */}
        <PortfolioLivePreview
          sections={portfolio.cv?.sections || []}
          template={currentTemplate}
          themeConfig={localTheme}
          userName={currentUser?.name || 'Tên ứng viên'}
          userAvatar={currentUser?.avatarUrl}
          cvTitle={portfolio.cv?.title || portfolio.cvTitle}
        />
      </div>
    </div>
  );
};
