import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Template, CvSummary, Section } from '@/types';
import { TemplateRenderer } from './TemplateRenderer';
import { IFramePreview } from './IFramePreview';
import { getTemplateSampleData } from '../utils/templateSampleData';
import { useCvList } from '@/features/cv/hooks/useCvList';
import { getCvDetail } from '@/features/cv/api/cvApi';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { 
  X, 
  Monitor, 
  Tablet, 
  Smartphone, 
  Sparkles, 
  FileText, 
  ArrowUpRight 
} from 'lucide-react';

interface TemplatePreviewModalProps {
  isOpen: boolean;
  template: Template | null;
  onClose: () => void;
  onUseTemplate: (templateId: string, template?: Template, lang?: 'vi' | 'en') => void;
}

export const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  isOpen,
  template,
  onClose,
  onUseTemplate,
}) => {
  const { t, i18n } = useTranslation();
  const { isAuthenticated } = useAuth();
  const initialLang = (i18n.language?.startsWith('en') ? 'en' : 'vi') as 'vi' | 'en';
  const [sampleLang, setSampleLang] = useState<'vi' | 'en'>(initialLang);
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [selectedUserCvId, setSelectedUserCvId] = useState<string>(''); // '' means using sample data

  // Sync initial language when global language changes
  useEffect(() => {
    if (i18n.language?.startsWith('en')) {
      setSampleLang('en');
    } else {
      setSampleLang('vi');
    }
  }, [i18n.language]);

  // Fetch list of user's CVs if authenticated
  const { cvs } = useCvList();

  // Fetch CV details if user selected one of their own CVs
  const { data: userCvDetail, isLoading: isUserCvLoading } = useQuery({
    queryKey: ['cvDetailPreview', selectedUserCvId],
    queryFn: () => getCvDetail(selectedUserCvId),
    enabled: !!selectedUserCvId && isAuthenticated,
  });

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Reset selected user CV on template change
  useEffect(() => {
    setSelectedUserCvId('');
  }, [template?.id]);

  if (!isOpen || !template) return null;

  const sampleData = getTemplateSampleData(template, sampleLang);

  // Compute actual sections and metadata to render
  let renderSections: Section[] = sampleData.sections;
  let renderUserName: string = sampleData.userName;
  let renderUserAvatar: string | null = sampleData.userAvatar;
  let renderCvTitle: string = sampleData.cvTitle;
  let renderTargetPosition: string = sampleData.targetPosition;

  if (selectedUserCvId && userCvDetail?.data) {
    const cvData = userCvDetail.data;
    renderSections = cvData.sections || [];
    renderCvTitle = cvData.title || sampleData.cvTitle;
    renderTargetPosition = cvData.targetPosition || cvData.title || sampleData.cvTitle;
    
    const cvCandidateName = (cvData.personalInfo as any)?.fullName;
    renderUserName = cvCandidateName || cvData.title || sampleData.userName;
    
    // Check if template allows photo AND CV has avatar photo
    const templateAllowsPhoto = template.layoutConfig?.showPhoto !== false;
    const cvAvatar = (cvData.personalInfo as any)?.avatarUrl;
    renderUserAvatar = templateAllowsPhoto && cvAvatar && cvAvatar.trim() !== '' ? cvAvatar : null;
  }

  // Device Frame widths
  const getContainerWidth = () => {
    switch (deviceMode) {
      case 'mobile':
        return 'max-w-[400px] shadow-2xl rounded-3xl border-[10px] border-gray-900 my-6 overflow-hidden';
      case 'tablet':
        return 'max-w-[768px] shadow-2xl rounded-2xl border-[8px] border-gray-800 my-6 overflow-hidden';
      case 'desktop':
      default:
        return 'w-full max-w-5xl shadow-xl rounded-2xl my-6';
    }
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'TECH':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'CREATIVE':
        return 'bg-pink-50 text-pink-700 border-pink-200';
      case 'BUSINESS':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'ACADEMIC':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const isDarkMode = Boolean(template.layoutConfig?.darkMode);
  const layoutType = (template.layoutConfig?.layout as string) || (template.layoutConfig?.type as string) || 'single-column';

  const displayedName = sampleLang === 'vi' ? (template.nameVi || template.name) : template.name;
  const displayedDesc = sampleLang === 'vi' ? (template.descriptionVi || template.description) : template.description;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#F8F9FA] w-full h-full md:rounded-2xl md:border md:border-[#EAEAEA] shadow-2xl flex flex-col overflow-hidden max-w-7xl max-h-[100dvh] md:max-h-[95vh]">
        
        {/* TOP BAR: Header & Interactive Controls */}
        <header className="bg-white border-b border-[#EAEAEA] px-4 sm:px-6 py-3 shrink-0 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          
          {/* Left: Template info */}
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif font-bold text-base sm:text-lg text-[#111111] tracking-tight">
                  {displayedName}
                </h2>
                <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border ${getCategoryBadgeClass(template.category)}`}>
                  {template.category}
                </span>
                {isDarkMode && (
                  <span className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-900 text-cyan-400 border border-slate-700">
                    Dark Mode
                  </span>
                )}
                <span className="hidden md:inline-block text-[10px] font-mono text-[#787774] px-2 py-0.5 rounded-full bg-[#F7F6F3] border border-[#EAEAEA]">
                  {layoutType === 'two-column' ? t('editor.layoutTwoColumn', '2 Cột') : layoutType === 'masonry' ? 'Bento Masonry' : t('editor.layoutSingle', '1 Cột')}
                </span>
              </div>
              <p className="text-xs text-[#787774] line-clamp-1 mt-0.5 max-w-md hidden sm:block">
                {displayedDesc}
              </p>
            </div>
          </div>

          {/* Center: Language Switcher & Device Switcher */}
          <div className="flex items-center gap-2">
            {/* Language Switcher for Sample Data */}
            <div className="flex items-center gap-1 bg-[#F7F6F3] p-1 rounded-xl border border-[#EAEAEA]">
              <button
                type="button"
                onClick={() => setSampleLang('vi')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                  sampleLang === 'vi'
                    ? 'bg-white text-[#111111] shadow-xs font-bold'
                    : 'text-[#787774] hover:text-[#111111]'
                }`}
                title="Bản mẫu Tiếng Việt"
              >
                <span>🇻🇳</span>
                <span className="hidden sm:inline">Tiếng Việt</span>
                <span className="sm:hidden">VI</span>
              </button>
              <button
                type="button"
                onClick={() => setSampleLang('en')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                  sampleLang === 'en'
                    ? 'bg-white text-[#111111] shadow-xs font-bold'
                    : 'text-[#787774] hover:text-[#111111]'
                }`}
                title="English Sample Version"
              >
                <span>🇬🇧</span>
                <span className="hidden sm:inline">English</span>
                <span className="sm:hidden">EN</span>
              </button>
            </div>

            {/* Device Switcher */}
            <div className="flex items-center gap-1 bg-[#F7F6F3] p-1 rounded-xl border border-[#EAEAEA]">
              <button
                type="button"
                onClick={() => setDeviceMode('desktop')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  deviceMode === 'desktop'
                    ? 'bg-white text-[#111111] shadow-xs font-semibold'
                    : 'text-[#787774] hover:text-[#111111]'
                }`}
                title={t('portfolio.editor.deviceDesktop', 'Desktop')}
              >
                <Monitor size={14} />
                <span className="hidden md:inline">{t('portfolio.editor.deviceDesktop', 'Desktop')}</span>
              </button>

              <button
                type="button"
                onClick={() => setDeviceMode('tablet')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  deviceMode === 'tablet'
                    ? 'bg-white text-[#111111] shadow-xs font-semibold'
                    : 'text-[#787774] hover:text-[#111111]'
                }`}
                title={t('portfolio.editor.deviceTablet', 'Tablet (768px)')}
              >
                <Tablet size={14} />
                <span className="hidden md:inline">{t('portfolio.editor.deviceTablet', 'Tablet')}</span>
              </button>

              <button
                type="button"
                onClick={() => setDeviceMode('mobile')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  deviceMode === 'mobile'
                    ? 'bg-white text-[#111111] shadow-xs font-semibold'
                    : 'text-[#787774] hover:text-[#111111]'
                }`}
                title={t('portfolio.editor.deviceMobile', 'Mobile (375px)')}
              >
                <Smartphone size={14} />
                <span className="hidden md:inline">{t('portfolio.editor.deviceMobile', 'Mobile')}</span>
              </button>
            </div>
          </div>

          {/* Right: Data Switcher & Actions */}
          <div className="flex items-center gap-2.5">
            {/* CV Data Switcher (if user has CVs) */}
            {isAuthenticated && cvs && cvs.length > 0 && (
              <div className="hidden lg:flex items-center gap-1.5">
                <FileText size={13} className="text-[#787774]" />
                <select
                  value={selectedUserCvId}
                  onChange={(e) => setSelectedUserCvId(e.target.value)}
                  className="text-xs py-1.5 pl-2.5 pr-8 rounded-lg border border-[#EAEAEA] bg-white text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
                >
                  <option value="">{t('templates.sampleDataBadge', 'Dữ liệu mẫu chuẩn ngành')}</option>
                  {cvs.map((cv: CvSummary) => (
                    <option key={cv.id} value={cv.id}>
                      {t('templates.yourDataPrefix', 'Dữ liệu của bạn: ')}{cv.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Primary CTA: Use this template */}
            <button
              type="button"
              onClick={() => {
                onUseTemplate(template.id, template, sampleLang);
                onClose();
              }}
              className="px-4 py-2 rounded-full bg-[#111111] text-white hover:bg-[#2C2C2C] active:scale-[0.98] transition-all text-xs font-medium flex items-center gap-2 shadow-xs"
            >
              <span>{t('templates.btnUseToCreate', 'Dùng mẫu này tạo Portfolio')}</span>
              <ArrowUpRight size={14} />
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-[#787774] hover:text-[#111111] hover:bg-[#F7F6F3] transition-colors"
              title={t('common.close', 'Đóng (Esc)')}
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* VIEWPORT CANVAS */}
        <div className="flex-1 bg-[#EEF0F2] overflow-y-auto p-4 sm:p-6 flex justify-center items-start">
          {isUserCvLoading ? (
            <div className="h-96 flex flex-col items-center justify-center gap-3">
              <LoadingSpinner size="lg" className="text-[#111111]" />
              <p className="text-xs font-mono text-[#787774]">
                {t('templates.loadingUserData', 'Đang tải dữ liệu CV của bạn vào mẫu giao diện...')}
              </p>
            </div>
          ) : (
            <div className={`transition-all duration-300 w-full ${getContainerWidth()} bg-white shadow-2xl h-[78vh] min-h-[500px]`}>
              <IFramePreview title="Template Preview Modal">
                <TemplateRenderer
                  sections={renderSections}
                  template={template}
                  themeConfig={{ ...sampleData.themeConfig, templateLang: sampleLang }}
                  userName={renderUserName}
                  userAvatar={renderUserAvatar}
                  cvTitle={renderCvTitle}
                  targetPosition={renderTargetPosition}
                  deviceMode={deviceMode}
                />
              </IFramePreview>
            </div>
          )}
        </div>

        {/* BOTTOM UTILITY BAR (Notice / Archetype Info) */}
        <footer className="bg-white border-t border-[#EAEAEA] px-6 py-2 shrink-0 flex items-center justify-between text-xs text-[#787774]">
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <Sparkles size={12} className="text-blue-600" />
            <span>
              {sampleLang === 'vi'
                ? 'Đang xem bản mẫu Tiếng Việt • Hỗ trợ Song ngữ VI • EN tự động chuẩn ATS'
                : 'Viewing English Sample Version • Native Dual-Language Support (VI • EN)'}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-3 font-mono text-[11px]">
            <span className="px-2 py-0.5 rounded bg-[#F7F6F3] border border-[#EAEAEA] font-semibold text-[#111111]">
              {sampleLang === 'vi' ? '🇻🇳 BẢN TIẾNG VIỆT' : '🇬🇧 ENGLISH VERSION'}
            </span>
            <span>•</span>
            <span>{t('portfolio.editor.viewMode', 'Khung xem')}: {deviceMode.toUpperCase()}</span>
            <span>•</span>
            <span>{t('portfolio.editor.escToClose', 'Nhấn ESC để đóng')}</span>
          </div>
        </footer>

      </div>
    </div>
  );
};
