import React from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePublicPortfolio } from '../features/portfolio/hooks/usePortfolio';
import { TemplateRenderer } from '../features/portfolio/components/TemplateRenderer';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';

export const PublicPortfolioPage: React.FC = () => {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const { data, isLoading, isError } = usePublicPortfolio(slug || '');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
        <p className="text-lg text-gray-600 mb-8">{t('portfolio.public.notFound', 'Không tìm thấy Portfolio hoặc đang ở chế độ riêng tư.')}</p>
        <a href="/" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
          {t('portfolio.public.backHome', 'Về trang chủ Vitaezy')}
        </a>
      </div>
    );
  }

  return (
    <TemplateRenderer
      sections={data.cv.sections}
      template={data.template}
      themeConfig={data.themeConfig}
      userName={data.userName}
      userAvatar={data.userAvatar}
      cvTitle={data.cv.title}
      targetPosition={data.cv.targetPosition || data.cv.title}
    />
  );
};
