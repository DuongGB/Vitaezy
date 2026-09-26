import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePublicPortfolio } from '../features/portfolio/hooks/usePortfolio';
import { TemplateRenderer } from '../features/portfolio/components/TemplateRenderer';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';

export const PublicPortfolioPage: React.FC = () => {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const { data, isLoading, isError } = usePublicPortfolio(slug || '');

  // SEO Dynamic Meta Tags, OpenGraph & JSON-LD Structured Data Integration
  useEffect(() => {
    if (!data) return;

    const candidateName = data.themeConfig?.customName || data.userName || 'Ứng viên Vitaezy';
    const candidatePosition = data.themeConfig?.customPosition || data.cv?.targetPosition || data.cv?.title || 'Hồ sơ năng lực';
    const candidateBio = data.themeConfig?.customBio || `${candidateName} - ${candidatePosition}. Khám phá kinh nghiệm, kỹ năng và các dự án tiêu biểu tại Vitaezy Portfolio.`;
    const pageTitle = `${candidateName} | ${candidatePosition} - Vitaezy Portfolio`;
    const pageUrl = window.location.href;

    const prevTitle = document.title;
    document.title = pageTitle;

    const dynamicNodes: HTMLElement[] = [];

    const setMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
      let element = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, key);
        document.head.appendChild(element);
        dynamicNodes.push(element);
      }
      element.setAttribute('content', content);
    };

    // Standard & OpenGraph Meta
    setMetaTag('name', 'description', candidateBio);
    setMetaTag('property', 'og:title', pageTitle);
    setMetaTag('property', 'og:description', candidateBio);
    setMetaTag('property', 'og:type', 'profile');
    setMetaTag('property', 'og:url', pageUrl);
    if (data.userAvatar) {
      setMetaTag('property', 'og:image', data.userAvatar);
    }
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', pageTitle);
    setMetaTag('name', 'twitter:description', candidateBio);

    // Canonical Link
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
      dynamicNodes.push(canonicalLink);
    }
    canonicalLink.setAttribute('href', pageUrl);

    // Schema.org Person JSON-LD Rich Snippet
    const schemaData = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: candidateName,
      jobTitle: candidatePosition,
      description: candidateBio,
      image: data.userAvatar || undefined,
      url: pageUrl,
    };

    const scriptJsonLd = document.createElement('script');
    scriptJsonLd.type = 'application/ld+json';
    scriptJsonLd.textContent = JSON.stringify(schemaData);
    document.head.appendChild(scriptJsonLd);
    dynamicNodes.push(scriptJsonLd);

    return () => {
      document.title = prevTitle;
      dynamicNodes.forEach((node) => node.remove());
    };
  }, [data]);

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
    <ErrorBoundary
      fallbackTitle="Lỗi hiển thị Portfolio"
      fallbackMessage="Đã xảy ra lỗi khi tạo giao diện portfolio. Vui lòng tải lại trang hoặc liên hệ quản trị viên."
    >
      <TemplateRenderer
        sections={data.cv?.sections || []}
        template={data.template}
        themeConfig={data.themeConfig}
        userName={data.userName}
        userAvatar={data.userAvatar}
        cvTitle={data.cv?.title || data.themeConfig?.customName || 'Portfolio'}
        targetPosition={data.themeConfig?.customPosition || data.cv?.targetPosition || data.cv?.title || ''}
      />
    </ErrorBoundary>
  );
};
