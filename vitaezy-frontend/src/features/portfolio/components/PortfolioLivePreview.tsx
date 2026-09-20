import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Section, Template, ThemeConfig } from '@/types';
import { TemplateRenderer } from './TemplateRenderer';
import { Monitor, Tablet, Smartphone } from 'lucide-react';

interface PortfolioLivePreviewProps {
  sections: Section[];
  template: Template;
  themeConfig: ThemeConfig;
  userName?: string;
  userAvatar?: string | null;
  cvTitle?: string;
}

export const PortfolioLivePreview: React.FC<PortfolioLivePreviewProps> = ({
  sections,
  template,
  themeConfig,
  userName,
  userAvatar,
  cvTitle,
}) => {
  const { t } = useTranslation();
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const getContainerWidth = () => {
    switch (deviceMode) {
      case 'mobile':
        return 'max-w-[400px] shadow-2xl rounded-2xl border-[8px] border-gray-800 overflow-hidden my-6';
      case 'tablet':
        return 'max-w-[768px] shadow-xl rounded-xl border-[6px] border-gray-700 overflow-hidden my-6';
      case 'desktop':
      default:
        return 'w-full max-w-5xl shadow-lg rounded-lg my-4';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-100 overflow-hidden">
      {/* Device Toolbar */}
      <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setDeviceMode('desktop')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              deviceMode === 'desktop'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Monitor size={14} /> {t('portfolio.editor.deviceDesktop', 'Desktop')}
          </button>
          <button
            onClick={() => setDeviceMode('tablet')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              deviceMode === 'tablet'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Tablet size={14} /> {t('portfolio.editor.deviceTablet', 'Tablet (768px)')}
          </button>
          <button
            onClick={() => setDeviceMode('mobile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              deviceMode === 'mobile'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Smartphone size={14} /> {t('portfolio.editor.deviceMobile', 'Mobile (375px)')}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-gray-600 font-medium">{t('portfolio.editor.livePreview', 'Xem trực tiếp')}</span>
        </div>
      </div>

      {/* Preview Viewport */}
      <div className="flex-1 overflow-y-auto p-4 flex justify-center items-start">
        <div className={`transition-all duration-300 w-full ${getContainerWidth()} bg-white min-h-[500px]`}>
          <TemplateRenderer
            sections={sections}
            template={template}
            themeConfig={themeConfig}
            userName={userName}
            userAvatar={userAvatar}
            cvTitle={cvTitle}
          />
        </div>
      </div>
    </div>
  );
};
