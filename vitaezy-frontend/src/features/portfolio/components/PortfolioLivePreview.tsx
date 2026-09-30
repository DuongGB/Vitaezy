import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Section, Template, ThemeConfig } from '@/types';
import { TemplateRenderer } from './TemplateRenderer';
import { IFramePreview } from './IFramePreview';
import { isColorDark } from '../utils/themeUtils';
import { 
  Monitor, 
  Tablet, 
  Smartphone, 
  ExternalLink, 
  Lock, 
  RotateCcw,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

interface PortfolioLivePreviewProps {
  sections: Section[];
  template: Template;
  themeConfig: ThemeConfig;
  userName?: string;
  userAvatar?: string | null;
  cvTitle?: string;
  targetPosition?: string;
  slug?: string;
  onOpenLiveTab?: () => void;
  onThemeChange?: (updatedTheme: Partial<ThemeConfig>) => void;
}

const PortfolioLivePreviewComponent: React.FC<PortfolioLivePreviewProps> = ({
  sections,
  template,
  themeConfig,
  userName,
  userAvatar,
  cvTitle,
  targetPosition,
  slug,
  onOpenLiveTab,
  onThemeChange,
}) => {
  const { t } = useTranslation();
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  const handleUpdateCustomText = (key: string, value: string) => {
    if (onThemeChange) {
      onThemeChange({
        customTexts: {
          ...(themeConfig.customTexts || {}),
          [key]: value,
        },
      });
    }
  };

  const displayUrl = slug ? `vitaezy.com/p/${slug}` : 'vitaezy.com/p/preview';

  const templateName = (template?.name || '').toLowerCase();
  const isDarkModeConfig = Boolean(template?.layoutConfig?.darkMode) || templateName.includes('dark');
  const defaultBg = isDarkModeConfig ? '#080C14' : '#FFFFFF';
  const effectiveBg = themeConfig.backgroundColor || defaultBg;
  const isDarkTheme = isColorDark(effectiveBg);

  const handleZoom = (delta: number) => {
    setZoomLevel((prev) => Math.min(Math.max(prev + delta, 60), 120));
  };

  const resetZoom = () => setZoomLevel(100);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F4F4F6] relative overflow-hidden select-none">
      
      {/* Studio Workbench Canvas Toolbar */}
      <div className="h-12 bg-white/95 backdrop-blur-md border-b border-gray-200/80 px-4 flex items-center justify-between z-10 shrink-0 shadow-2xs">
        
        {/* Device Switcher Segmented Control */}
        <div className="flex items-center gap-1 bg-gray-100/90 p-0.5 rounded-xl border border-gray-200/60">
          <button
            type="button"
            onClick={() => setDeviceMode('desktop')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              deviceMode === 'desktop'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'
            }`}
          >
            <Monitor size={14} className={deviceMode === 'desktop' ? 'text-blue-600' : ''} />
            <span>{t('portfolio.editor.deviceDesktop', 'Desktop')}</span>
          </button>
          
          <button
            type="button"
            onClick={() => setDeviceMode('tablet')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              deviceMode === 'tablet'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'
            }`}
          >
            <Tablet size={14} className={deviceMode === 'tablet' ? 'text-blue-600' : ''} />
            <span>{t('portfolio.editor.deviceTablet', 'Tablet (768px)')}</span>
          </button>
          
          <button
            type="button"
            onClick={() => setDeviceMode('mobile')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              deviceMode === 'mobile'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'
            }`}
          >
            <Smartphone size={14} className={deviceMode === 'mobile' ? 'text-blue-600' : ''} />
            <span>{t('portfolio.editor.deviceMobile', 'Mobile (390px)')}</span>
          </button>
        </div>

        {/* Center: Live Sync status indicator */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200/60 rounded-full text-[11px] font-medium">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>Live Studio Sync</span>
        </div>

        {/* Right Tools: Zoom & Open Link */}
        <div className="flex items-center gap-2">
          {/* Zoom controls */}
          <div className="flex items-center gap-1 bg-gray-100/90 p-0.5 rounded-lg border border-gray-200/60 text-gray-600">
            <button
              type="button"
              onClick={() => handleZoom(-10)}
              className="p-1 hover:text-gray-900 hover:bg-white rounded transition-colors"
              title={t('common.zoomOut', 'Thu nhỏ')}
            >
              <ZoomOut size={13} />
            </button>
            <button
              type="button"
              onClick={resetZoom}
              className="text-[11px] font-mono font-medium px-1.5 hover:text-gray-900"
              title={t('portfolio.editor.resetZoom', 'Đặt lại 100%')}
            >
              {zoomLevel}%
            </button>
            <button
              type="button"
              onClick={() => handleZoom(10)}
              className="p-1 hover:text-gray-900 hover:bg-white rounded transition-colors"
              title={t('common.zoomIn', 'Phóng to')}
            >
              <ZoomIn size={13} />
            </button>
            {zoomLevel !== 100 && (
              <button
                type="button"
                onClick={resetZoom}
                className="p-1 hover:text-gray-900 text-gray-400 hover:bg-white rounded transition-colors border-l border-gray-200"
                title={t('portfolio.editor.resetZoom', 'Khôi phục zoom')}
              >
                <RotateCcw size={11} />
              </button>
            )}
          </div>

          {slug && (
            <button
              type="button"
              onClick={onOpenLiveTab ? onOpenLiveTab : () => window.open(`/p/${slug}`, '_blank', 'noopener,noreferrer')}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 shadow-2xs transition-colors cursor-pointer"
              title={t('portfolio.editor.openLiveTabTooltip', 'Xem trang thực tế trên tab mới')}
            >
              <ExternalLink size={12} />
              <span className="hidden sm:inline">{t('portfolio.editor.openLiveTab', 'Mở tab')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Architectural Studio Grid Canvas Area */}
      <div 
        className="flex-1 overflow-auto p-4 sm:p-8 flex justify-center items-start"
        style={{
          backgroundImage: 'radial-gradient(#d4d4d8 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div 
          className="transition-transform duration-200 ease-out origin-top flex justify-center w-full"
          style={{ transform: `scale(${zoomLevel / 100})` }}
        >
          {/* DESKTOP FRAME: Realistic macOS Browser Window */}
          {deviceMode === 'desktop' && (
            <div className="w-full max-w-6xl bg-white dark:bg-slate-900 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.12)] border border-gray-300/80 dark:border-slate-800 overflow-hidden flex flex-col my-2 transition-all">
              {/* Browser Window Chrome Topbar */}
              <div className="h-10 bg-[#FAFAFA] dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-4 flex items-center justify-between shrink-0 select-none">
                {/* Traffic light dots */}
                <div className="flex items-center gap-2 w-20">
                  <span className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E] inline-block shadow-2xs" />
                  <span className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123] inline-block shadow-2xs" />
                  <span className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29] inline-block shadow-2xs" />
                </div>

                {/* Simulated URL pill */}
                <div className="flex-1 max-w-md mx-auto">
                  <div className="bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-700 rounded-lg py-1 px-3 flex items-center justify-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-mono shadow-2xs">
                    <Lock size={11} className="text-emerald-600" />
                    <span className="text-gray-400">https://</span>
                    <span className="text-gray-800 dark:text-gray-200 font-medium truncate">{displayUrl}</span>
                  </div>
                </div>

                {/* Right filler */}
                <div className="w-20 flex justify-end">
                  <span className="text-[10px] font-mono uppercase text-gray-400 tracking-wider">Preview</span>
                </div>
              </div>

              {/* Viewport Content with Isolated Viewport IFrame */}
              <div 
                className="w-full h-[calc(100vh-190px)] min-h-[620px] transition-colors"
                style={{ backgroundColor: effectiveBg }}
              >
                <IFramePreview title="Desktop Preview">
                  <TemplateRenderer
                    sections={sections}
                    template={template}
                    themeConfig={themeConfig}
                    userName={userName}
                    userAvatar={userAvatar}
                    cvTitle={cvTitle}
                    targetPosition={targetPosition}
                    deviceMode="desktop"
                    isEditable={true}
                    onUpdateCustomText={handleUpdateCustomText}
                  />
                </IFramePreview>
              </div>
            </div>
          )}

          {/* TABLET FRAME: Modern iPad Bezel */}
          {deviceMode === 'tablet' && (
            <div className="w-[768px] bg-slate-900 rounded-[32px] p-3.5 shadow-[0_25px_60px_rgba(0,0,0,0.2)] border-4 border-slate-700 my-4 transition-all">
              <div 
                className="rounded-[20px] overflow-hidden flex flex-col border border-gray-200"
                style={{ backgroundColor: effectiveBg }}
              >
                {/* Simulated Tablet Status bar */}
                <div className={`h-6 border-b px-4 flex items-center justify-between text-[10px] font-mono ${
                  isDarkTheme ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-gray-50/90 border-gray-100 text-gray-500'
                }`}>
                  <span>9:41 AM</span>
                  <div className="flex items-center gap-1.5">
                    <Lock size={10} className={isDarkTheme ? 'text-slate-400' : 'text-gray-400'} />
                    <span className={`truncate max-w-[200px] ${isDarkTheme ? 'text-slate-200' : 'text-gray-700'}`}>{displayUrl}</span>
                  </div>
                  <span>100%</span>
                </div>

                {/* Tablet Content with Isolated Viewport IFrame */}
                <div className="h-[740px] w-full">
                  <IFramePreview title="Tablet Preview">
                    <TemplateRenderer
                      sections={sections}
                      template={template}
                      themeConfig={themeConfig}
                      userName={userName}
                      userAvatar={userAvatar}
                      cvTitle={cvTitle}
                      targetPosition={targetPosition}
                      deviceMode="tablet"
                      isEditable={true}
                      onUpdateCustomText={handleUpdateCustomText}
                    />
                  </IFramePreview>
                </div>
              </div>
            </div>
          )}

          {/* MOBILE FRAME: Modern iPhone Chassis with Dynamic Island */}
          {deviceMode === 'mobile' && (
            <div className="w-[390px] bg-slate-950 rounded-[48px] p-3 shadow-[0_30px_70px_rgba(0,0,0,0.25)] border-[6px] border-slate-800 my-4 transition-all relative">
              <div 
                className="rounded-[36px] overflow-hidden flex flex-col border relative transition-colors"
                style={{ 
                  backgroundColor: effectiveBg,
                  borderColor: isDarkTheme ? '#1e293b' : '#e2e8f0',
                }}
              >
                
                {/* Dynamic Island Notch */}
                <div 
                  className={`h-8 border-b flex items-center justify-center relative shrink-0 ${
                    isDarkTheme ? 'bg-[#080C14] border-slate-800/80' : 'bg-white border-gray-100'
                  }`}
                >
                  <div className="w-24 h-4 bg-slate-900 rounded-full flex items-center justify-end px-2">
                    <span className="w-2 h-2 rounded-full bg-slate-800" />
                  </div>
                </div>

                {/* Mobile Content with Isolated Viewport IFrame (Exact 390px Viewport) */}
                <div className="h-[680px] w-full">
                  <IFramePreview title="Mobile Preview">
                    <TemplateRenderer
                      sections={sections}
                      template={template}
                      themeConfig={themeConfig}
                      userName={userName}
                      userAvatar={userAvatar}
                      cvTitle={cvTitle}
                      targetPosition={targetPosition}
                      deviceMode="mobile"
                      isEditable={true}
                      onUpdateCustomText={handleUpdateCustomText}
                    />
                  </IFramePreview>
                </div>

                {/* Home Indicator bar */}
                <div 
                  className={`h-5 flex items-center justify-center shrink-0 ${
                    isDarkTheme ? 'bg-[#080C14]' : 'bg-white'
                  }`}
                >
                  <div className="w-32 h-1 bg-slate-400/40 rounded-full" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const PortfolioLivePreview = React.memo(PortfolioLivePreviewComponent);
export default PortfolioLivePreview;
