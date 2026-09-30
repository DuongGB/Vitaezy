import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePortfolioDetail, useUpdatePortfolio } from '../features/portfolio/hooks/usePortfolio';
import { useTemplates } from '../features/portfolio/hooks/useTemplates';
import { PortfolioSettingsSidebar } from '../features/portfolio/components/PortfolioSettingsSidebar';
import { PortfolioLivePreview } from '../features/portfolio/components/PortfolioLivePreview';
import { useGuestPortfolioStore } from '../features/portfolio/hooks/useGuestPortfolioStore';
import { GuestStudioBanner } from '../features/portfolio/components/GuestStudioBanner';
import { ImportCvDropzone } from '../features/portfolio/components/ImportCvDropzone';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { Button } from '@/shared/ui/Button';
import { 
  ArrowLeft, 
  ExternalLink, 
  Globe, 
  Copy, 
  Check, 
  Save,
  Undo2,
  Redo2,
  RefreshCw,
  UploadCloud,
  X,
  PanelLeft,
  PanelLeftClose
} from 'lucide-react';
import { ThemeConfig, PortfolioDetail } from '@/types';
import { useAuthStore } from '../features/auth/stores/authStore';
import { notify } from '@/shared/lib/notify';
import { LanguageSwitcher } from '@/shared/components/LanguageSwitcher';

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

  const isGuestMode = !portfolioId || window.location.pathname.includes('/studio');
  const guestTemplate = useGuestPortfolioStore((state) => state.template);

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
  const [showImportModal, setShowImportModal] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Guard against redundant re-syncing while user is actively editing
  const isInitializedRef = useRef(false);

  // Undo / Redo History Stacks
  const [historyPast, setHistoryPast] = useState<ThemeConfig[]>([]);
  const [historyFuture, setHistoryFuture] = useState<ThemeConfig[]>([]);

  // Production Auto-save & Debounce
  const [autoSaveEnabled, setAutoSaveEnabled] = useState<boolean>(() => {
    return localStorage.getItem('vitaezy_portfolio_autosave') !== 'false';
  });
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Reset initialization flag when portfolioId changes
  useEffect(() => {
    isInitializedRef.current = false;
  }, [portfolioId]);

  // Guard against guest entering studio without an existing draft
  useEffect(() => {
    if (isGuestMode) {
      const state = useGuestPortfolioStore.getState();
      if (!state.hasDraft && !state.templateId) {
        navigate('/portfolios', { replace: true });
      }
    }
  }, [isGuestMode, navigate]);

  // Synchronize state once on mount or when data first resolves
  useEffect(() => {
    if (isInitializedRef.current) return;

    if (isGuestMode) {
      const state = useGuestPortfolioStore.getState();
      if (!state.hasDraft && !state.templateId) {
        navigate('/portfolios', { replace: true });
        return;
      }

      if (state.themeConfig && Object.keys(state.themeConfig).length > 0) {
        setLocalTheme({
          ...defaultThemeConfig,
          ...state.themeConfig,
        });
      }
      setSelectedTemplateId(state.templateId || (templates[0]?.id || ''));
      setLocalSlug(state.slug || '');
      setIsPublic(state.isPublic ?? true);
      isInitializedRef.current = true;
      return;
    }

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
      isInitializedRef.current = true;
    }
  }, [portfolio, isGuestMode, templates]);

  const handleThemeChange = (newTheme: ThemeConfig) => {
    setHistoryPast((prev) => [...prev.slice(-24), localTheme]);
    setHistoryFuture([]);
    setLocalTheme(newTheme);
    setIsDirty(true);
    setAutoSaveStatus('idle');
  };

  const handleUndo = useCallback(() => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    if (!previous) return;
    setHistoryPast((prev) => prev.slice(0, prev.length - 1));
    setHistoryFuture((prev) => [localTheme, ...prev]);
    setLocalTheme(previous);
    setIsDirty(true);
    if (isGuestMode) {
      useGuestPortfolioStore.getState().updateThemeConfig(previous);
    }
    notify.info(t('portfolio.editor.undoToast', 'Đã hoàn tác thao tác (Undo)'));
  }, [historyPast, localTheme, isGuestMode, t]);

  const handleRedo = useCallback(() => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    if (!next) return;
    setHistoryFuture((prev) => prev.slice(1));
    setHistoryPast((prev) => [...prev, localTheme]);
    setLocalTheme(next);
    setIsDirty(true);
    if (isGuestMode) {
      useGuestPortfolioStore.getState().updateThemeConfig(next);
    }
    notify.info(t('portfolio.editor.redoToast', 'Đã làm lại thao tác (Redo)'));
  }, [historyFuture, localTheme, isGuestMode, t]);

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId);
    setIsDirty(true);
    setAutoSaveStatus('idle');

    if (isGuestMode) {
      const tpl = templates.find((t) => t.id === templateId);
      useGuestPortfolioStore.getState().setTemplateId(templateId, tpl);
    }
  };

  const handleSlugChange = (slug: string) => {
    setLocalSlug(slug);
    setIsDirty(true);
    setAutoSaveStatus('idle');

    if (isGuestMode) {
      useGuestPortfolioStore.getState().setSlug(slug);
    }
  };

  const handlePublicToggle = (pub: boolean) => {
    setIsPublic(pub);
    setIsDirty(true);
    setAutoSaveStatus('idle');

    if (isGuestMode) {
      useGuestPortfolioStore.getState().setIsPublic(pub);
    }
  };

  const handleToggleAutoSave = () => {
    const nextState = !autoSaveEnabled;
    setAutoSaveEnabled(nextState);
    localStorage.setItem('vitaezy_portfolio_autosave', String(nextState));
    if (nextState) {
      notify.success(t('portfolio.editor.autoSaveOn', 'Đã bật tính năng Tự động lưu'));
    } else {
      notify.info(t('portfolio.editor.autoSaveOff', 'Đã tắt tính năng Tự động lưu'));
    }
  };

  // Manual explicit save action (Ctrl+S or Save Button)
  const handleSave = useCallback(async () => {
    if (isGuestMode) {
      const storeState = useGuestPortfolioStore.getState();
      storeState.updateThemeConfig(localTheme);
      if (selectedTemplateId) {
        storeState.setTemplateId(selectedTemplateId, templates.find((t) => t.id === selectedTemplateId));
      }
      if (localSlug) {
        storeState.setSlug(localSlug);
      }
      storeState.setIsPublic(isPublic);
      setIsDirty(false);
      setAutoSaveStatus('saved');
      setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      notify.success('Đã lưu bản nháp Portfolio trên trình duyệt của bạn!');
      return;
    }

    if (!portfolioId || updatePortfolioMutation.isPending) return;
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    const toastId = notify.loading(t('portfolio.editor.savingToast', 'Đang lưu cấu hình Portfolio...'));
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
      setAutoSaveStatus('saved');
      setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      notify.success(t('portfolio.editor.saveSuccess', 'Đã lưu thiết kế Portfolio thành công!'), { id: toastId });
    } catch (err: any) {
      const message = err?.response?.data?.detail || err?.response?.data?.message || err?.message || t('common.error', 'Có lỗi xảy ra khi lưu');
      notify.error(message, { id: toastId });
    }
  }, [isGuestMode, localTheme, selectedTemplateId, templates, localSlug, isPublic, portfolioId, updatePortfolioMutation, t]);

  // Production Debounced Auto-save
  useEffect(() => {
    if (!isDirty || !autoSaveEnabled) return;

    setAutoSaveStatus('saving');

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(async () => {
      try {
        if (isGuestMode) {
          useGuestPortfolioStore.getState().updateThemeConfig(localTheme);
        } else if (portfolioId) {
          await updatePortfolioMutation.mutateAsync({
            id: portfolioId,
            data: {
              themeConfig: localTheme,
              templateId: selectedTemplateId || undefined,
              slug: localSlug || undefined,
              isPublic,
            },
          });
        }
        setIsDirty(false);
        setAutoSaveStatus('saved');
        setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      } catch (err: any) {
        setAutoSaveStatus('idle');
      }
    }, isGuestMode ? 800 : 1000);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [localTheme, selectedTemplateId, localSlug, isPublic, isDirty, autoSaveEnabled, isGuestMode, portfolioId, updatePortfolioMutation]);

  // Global hotkeys: Ctrl+S (Save), Ctrl+Z (Undo), Ctrl+Y / Ctrl+Shift+Z (Redo)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdKey = isMac ? e.metaKey : e.ctrlKey;

      if (cmdKey && e.key === 's') {
        e.preventDefault();
        handleSave();
      } else if (cmdKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setIsSidebarOpen((prev) => !prev);
      } else if (cmdKey && !e.shiftKey && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      } else if (cmdKey && (e.key === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSave, handleUndo, handleRedo]);

  const handleCopyLink = () => {
    const activeSlug = localSlug || portfolio?.slug;
    if (!activeSlug) return;
    const url = `${window.location.origin}/p/${activeSlug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    notify.success(t('portfolio.linkCopied', 'Đã sao chép liên kết Portfolio!'));
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenLiveTab = useCallback(async () => {
    if (isGuestMode) {
      notify.info('Bạn đang ở chế độ Khách vãng lai. Hãy bấm "Lưu vào tài khoản" để nhận đường link công khai trực tiếp!');
      return;
    }

    const targetSlug = localSlug || portfolio?.slug;
    if (!targetSlug) return;
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    if (isDirty && portfolioId) {
      const toastId = notify.loading(t('portfolio.editor.savingBeforeLive', 'Đang lưu thay đổi trước khi mở trang thực tế...'));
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
        notify.success(t('portfolio.editor.saveSuccess', 'Đã lưu thiết kế thành công!'), { id: toastId });
      } catch (err: any) {
        const message = err?.response?.data?.detail || err?.response?.data?.message || err?.message || t('common.error', 'Có lỗi xảy ra khi lưu');
        notify.error(`${message}`, { id: toastId });
      }
    }
    window.open(`/p/${targetSlug}`, '_blank', 'noopener,noreferrer');
  }, [isGuestMode, localSlug, portfolio?.slug, isDirty, portfolioId, updatePortfolioMutation, localTheme, selectedTemplateId, isPublic, t]);

  // Loading and Error Guards
  if (isGuestMode) {
    if (templates.length === 0) {
      return (
        <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#FBFBFA] gap-3">
          <LoadingSpinner size="lg" className="text-blue-600" />
          <p className="text-xs font-mono text-gray-500">{t('portfolio.editor.loadingStudio', 'Đang khởi tạo Portfolio Studio...')}</p>
        </div>
      );
    }
  } else {
    if (isLoading) {
      return (
        <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#FBFBFA] gap-3">
          <LoadingSpinner size="lg" className="text-blue-600" />
          <p className="text-xs font-mono text-gray-500">{t('portfolio.editor.loadingStudio', 'Đang khởi tạo Portfolio Studio...')}</p>
        </div>
      );
    }

    if (isError || !portfolio) {
      return (
        <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#FBFBFA] p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <Globe size={24} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">{t('portfolio.editor.notFound', 'Không tìm thấy Portfolio')}</h2>
          <p className="text-sm text-gray-500 max-w-md">
            {t('portfolio.editor.notFoundDesc', 'Portfolio này không tồn tại hoặc bạn không có quyền truy cập.')}
          </p>
          <Button onClick={() => navigate('/portfolios')} className="bg-blue-600 text-white text-xs px-5 py-2">
            {t('portfolio.editor.backToList', 'Quay lại danh sách Portfolio')}
          </Button>
        </div>
      );
    }
  }

  // Build effective portfolio object
  const activeTemplate =
    templates.find((t) => t.id === selectedTemplateId) ||
    (isGuestMode ? guestTemplate : portfolio?.template) ||
    templates[0] || {
      id: 'default',
      name: 'Minimalist Pro',
      category: 'TECH',
      description: 'Default Template',
      thumbnailUrl: null,
      layoutConfig: {},
      isDefault: true,
    };

  const effectivePortfolio: PortfolioDetail = isGuestMode ? {
    id: 'guest-draft',
    cvId: null,
    cvTitle: null,
    templateId: selectedTemplateId || activeTemplate.id,
    templateName: activeTemplate.name,
    slug: localSlug || '',
    themeConfig: localTheme,
    isPublic,
    viewCount: 0,
    createdAt: new Date().toISOString(),
    userName: localTheme.customName || 'Ứng viên Vitaezy',
    userAvatar: localTheme.customAvatarUrl || null,
    cv: null,
    template: activeTemplate,
  } : portfolio!;

  const activeSlug = localSlug || effectivePortfolio.slug;
  const cvTitle = effectivePortfolio.cv?.title || effectivePortfolio.cvTitle || t('portfolio.editor.linkedCv', 'Bản CV liên kết');

  return (
    <div className="h-full w-full flex flex-col bg-[#F4F4F6] overflow-hidden select-none">
      
      {/* Guest Mode Top Announcement Banner */}
      {isGuestMode && (
        <GuestStudioBanner onImportClick={() => setShowImportModal(true)} />
      )}

      {/* Studio Unified Header */}
      <header className="h-14 bg-white border-b border-gray-200/90 px-4 sm:px-6 flex items-center justify-between z-30 shadow-2xs shrink-0">
        
        {/* Left: Brand + Breadcrumbs + Status */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(isGuestMode ? '/templates' : '/portfolios')}
            className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors shrink-0"
            title={isGuestMode ? 'Về thư viện mẫu' : t('portfolio.editor.backToList', 'Về danh sách Portfolio')}
          >
            <ArrowLeft size={18} />
          </button>

          {/* Toggle Sidebar Collapse Button */}
          <button
            type="button"
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            className={`p-1.5 rounded-xl transition-colors shrink-0 ${
              isSidebarOpen 
                ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-100' 
                : 'text-blue-600 bg-blue-50 hover:bg-blue-100 ring-1 ring-blue-200'
            }`}
            title={isSidebarOpen ? 'Thu gọn thanh điều khiển (Ctrl+B)' : 'Mở thanh điều khiển (Ctrl+B)'}
          >
            {isSidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
          </button>

          {/* Logo Mark */}
          <div className="hidden sm:flex items-center gap-1.5 pr-2 border-r border-gray-200 shrink-0">
            <span className="font-serif italic font-bold text-base text-gray-900">Vitaezy</span>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-mono uppercase bg-blue-50 text-blue-700 font-semibold border border-blue-100">
              {isGuestMode ? 'Guest Studio' : 'Studio'}
            </span>
          </div>

          {/* Active Template & CV Name */}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-gray-700 font-medium">
              <span className="font-bold truncate text-gray-900">{activeTemplate.name}</span>
              <span className="text-gray-300">•</span>
              <span className="truncate text-gray-500 text-[11px]">
                {effectivePortfolio.cv ? cvTitle : (localTheme.customName || 'Portfolio độc lập')}
              </span>
            </div>
            
            {/* Auto-save & Status indicator */}
            <div className="flex items-center gap-2 text-[10px]">
              {autoSaveStatus === 'saving' && (
                <span className="text-blue-600 flex items-center gap-1 font-mono">
                  <RefreshCw size={10} className="animate-spin" /> {t('portfolio.editor.autoSaving', 'Đang lưu tự động...')}
                </span>
              )}
              {autoSaveStatus === 'saved' && (
                <span className="text-emerald-600 flex items-center gap-1 font-mono">
                  <Check size={10} /> {lastSavedAt ? `${t('portfolio.editor.savedAt', 'Đã lưu lúc')} ${lastSavedAt}` : t('portfolio.editor.allSaved', 'Đã lưu')}
                </span>
              )}
              {isDirty && autoSaveStatus === 'idle' && (
                <span className="text-amber-500 flex items-center gap-1 font-mono">
                  ● {t('portfolio.editor.unsavedChanges', 'Có thay đổi chưa lưu')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center: Undo / Redo & Auto-save Controls */}
        <div className="hidden lg:flex items-center gap-1 bg-gray-100/80 p-1 rounded-xl border border-gray-200/60 shadow-2xs">
          <button
            type="button"
            onClick={handleUndo}
            disabled={historyPast.length === 0}
            className="p-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            title={`${t('portfolio.editor.undo', 'Hoàn tác')} (Ctrl+Z)`}
          >
            <Undo2 size={14} />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={historyFuture.length === 0}
            className="p-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            title={`${t('portfolio.editor.redo', 'Làm lại')} (Ctrl+Y)`}
          >
            <Redo2 size={14} />
          </button>
          <div className="w-[1px] h-3.5 bg-gray-300 mx-1" />
          <button
            type="button"
            onClick={handleToggleAutoSave}
            className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-medium transition-all ${
              autoSaveEnabled
                ? 'bg-blue-50 text-blue-700 font-semibold'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            title="Bật/Tắt chế độ tự động lưu thay đổi vào cơ sở dữ liệu"
          >
            {autoSaveEnabled ? 'Auto-save: BẬT' : 'Auto-save: TẮT'}
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Template Content Language Switcher */}
          <div className="flex items-center gap-1 bg-gray-100/90 p-1 rounded-xl border border-gray-200/80 shadow-2xs">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider px-1 hidden xl:inline">
              Bản mẫu:
            </span>
            <button
              type="button"
              onClick={() => {
                handleThemeChange({ ...localTheme, templateLang: 'vi' });
                notify.info('Đã chuyển hiển thị sang bản Tiếng Việt');
              }}
              className={`px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                (localTheme.templateLang || 'vi') === 'vi'
                  ? 'bg-white text-blue-700 shadow-2xs font-extrabold'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
              title="Chuyển sang bản mẫu Tiếng Việt"
            >
              <span>🇻🇳</span>
              <span className="text-[11px]">VI</span>
            </button>
            <button
              type="button"
              onClick={() => {
                handleThemeChange({ ...localTheme, templateLang: 'en' });
                notify.info('Switched to English Template Version');
              }}
              className={`px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                localTheme.templateLang === 'en'
                  ? 'bg-white text-blue-700 shadow-2xs font-extrabold'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
              title="Chuyển sang bản mẫu Tiếng Anh (English)"
            >
              <span>🇬🇧</span>
              <span className="text-[11px]">EN</span>
            </button>
          </div>

          {/* Public Link Pill */}
          {!isGuestMode && activeSlug && (
            <div className="hidden md:flex items-center gap-1.5 bg-gray-50 border border-gray-200/80 rounded-xl px-2.5 py-1 text-xs text-gray-600 shadow-2xs">
              <span className="text-gray-400 font-mono text-[11px]">/p/{activeSlug}</span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="text-gray-500 hover:text-blue-600 p-0.5 rounded transition-colors"
                title={t('portfolio.editor.copySlug', 'Sao chép đường dẫn')}
              >
                {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
              </button>
            </div>
          )}

          {/* Quick Import CV Button for Studio */}
          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            className="hidden sm:flex items-center gap-1.5 text-xs text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-xl font-medium transition-colors"
            title="Bóc tách nội dung từ tệp CV mới"
          >
            <UploadCloud size={13} className="text-blue-600" />
            <span>Import CV</span>
          </button>

          {/* View Live Tab Button */}
          {!isGuestMode && (
            <button
              type="button"
              onClick={handleOpenLiveTab}
              className="hidden sm:flex items-center gap-1.5 text-xs text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-xl font-medium transition-colors shadow-2xs"
            >
              <ExternalLink size={13} className="text-gray-500" />
              <span className="hidden sm:inline">{t('portfolio.editor.openLive', 'Mở trang xem thực tế')}</span>
            </button>
          )}

          {/* Primary Save Action */}
          <Button
            size="sm"
            onClick={handleSave}
            isLoading={updatePortfolioMutation.isPending}
            className={`text-xs px-4 sm:px-5 py-2 rounded-xl flex items-center gap-1.5 font-semibold shadow-xs transition-all ${
              isDirty
                ? 'bg-blue-600 hover:bg-blue-700 text-white ring-2 ring-blue-600/30'
                : 'bg-gray-900 hover:bg-gray-800 text-white'
            }`}
          >
            <Save size={13} />
            <span>{isGuestMode ? 'Lưu bản nháp' : t('portfolio.editor.btnSave', 'Lưu thay đổi')}</span>
            <span className="hidden xl:inline text-[10px] opacity-60 font-mono pl-1">Ctrl+S</span>
          </Button>

          {/* Language Switcher */}
          <div className="hidden sm:block border-l border-gray-200 pl-3">
            <LanguageSwitcher variant="toggle" />
          </div>

          {/* User Avatar */}
          {currentUser && (
            <div className="shrink-0 pl-1">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full border border-gray-200 object-cover"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-bold">
                  {currentUser.name?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Studio Split Workspace Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Inspector Sidebar Controls with Smooth Collapse Animation */}
        <div 
          className={`transition-all duration-300 ease-in-out shrink-0 overflow-hidden ${
            isSidebarOpen ? 'w-[390px] sm:w-[420px]' : 'w-0'
          }`}
        >
          <div className="w-[390px] sm:w-[420px] h-full">
            <PortfolioSettingsSidebar
              sections={effectivePortfolio.cv?.sections || []}
              themeConfig={localTheme}
              onThemeChange={handleThemeChange}
              selectedTemplateId={selectedTemplateId}
              onTemplateSelect={handleTemplateSelect}
              templates={templates}
              slug={localSlug}
              onSlugChange={handleSlugChange}
              isPublic={isPublic}
              onPublicToggle={handlePublicToggle}
              cvId={effectivePortfolio.cvId}
              cvTitle={cvTitle}
              userName={effectivePortfolio.userName || t('portfolio.editor.defaultCandidateName', 'Tên ứng viên')}
              targetPosition={effectivePortfolio.cv?.targetPosition || localTheme.customPosition || cvTitle}
              onSave={handleSave}
              isSaving={updatePortfolioMutation.isPending}
              isDirty={isDirty}
            />
          </div>
        </div>

        {/* Right Studio Canvas Live Preview */}
        {(() => {
          const templateAllowsPhoto = activeTemplate.layoutConfig?.showPhoto !== false;
          const candidateAvatar = templateAllowsPhoto 
            ? (localTheme.customAvatarUrl || effectivePortfolio.userAvatar || null) 
            : null;
          const candidateName = localTheme.customName || effectivePortfolio.userName || t('portfolio.editor.defaultCandidateName', 'Tên ứng viên');
          const candidatePosition = localTheme.customPosition || effectivePortfolio.cv?.targetPosition || cvTitle;

          return (
            <PortfolioLivePreview
              sections={effectivePortfolio.cv?.sections || []}
              template={activeTemplate}
              themeConfig={localTheme}
              userName={candidateName}
              userAvatar={candidateAvatar}
              cvTitle={cvTitle}
              targetPosition={candidatePosition}
              slug={activeSlug}
              onOpenLiveTab={handleOpenLiveTab}
              onThemeChange={(updatedTheme) => handleThemeChange({ ...localTheme, ...updatedTheme })}
            />
          );
        })()}
      </div>

      {/* Quick Import CV Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fade-in backdrop-blur-2xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                <UploadCloud className="w-4 h-4 text-blue-600" />
                Tải lên tệp CV để trích xuất nội dung vào Portfolio
              </h3>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>

            <ImportCvDropzone
              onParsed={(result) => {
                if (isGuestMode) {
                  useGuestPortfolioStore.getState().initFromParsedCv(result.sections, result.personalInfo, activeTemplate);
                }
                setLocalTheme((prev) => ({
                  ...prev,
                  customName: result.personalInfo?.fullName || prev.customName,
                  customPosition: result.personalInfo?.targetPosition || prev.customPosition,
                  customBio: result.personalInfo?.summary || prev.customBio,
                  customAvatarUrl: result.personalInfo?.avatarUrl || prev.customAvatarUrl,
                  customSections: result.sections,
                  sourceType: 'CV_IMPORTED',
                }));
                setIsDirty(true);
                setShowImportModal(false);
                notify.success('Đã cập nhật các components trên Studio từ CV tải lên!');
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
