import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePortfolioDetail, useUpdatePortfolio } from '../features/portfolio/hooks/usePortfolio';
import { useTemplates } from '../features/portfolio/hooks/useTemplates';
import { PortfolioSettingsSidebar } from '../features/portfolio/components/PortfolioSettingsSidebar';
import { PortfolioLivePreview } from '../features/portfolio/components/PortfolioLivePreview';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { Button } from '@/shared/ui/Button';
import { 
  ArrowLeft, 
  ExternalLink, 
  Globe, 
  Lock, 
  Copy, 
  Check, 
  Save,
  Undo2,
  Redo2,
  RefreshCw
} from 'lucide-react';
import { ThemeConfig } from '@/types';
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
    // Push current theme to history past stack (limit 25 steps)
    setHistoryPast((prev) => [...prev.slice(-24), localTheme]);
    setHistoryFuture([]); // clear redo stack on new action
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
    notify.info(t('portfolio.editor.undoToast', 'Đã hoàn tác thao tác (Undo)'));
  }, [historyPast, localTheme, t]);

  const handleRedo = useCallback(() => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    if (!next) return;
    setHistoryFuture((prev) => prev.slice(1));
    setHistoryPast((prev) => [...prev, localTheme]);
    setLocalTheme(next);
    setIsDirty(true);
    notify.info(t('portfolio.editor.redoToast', 'Đã làm lại thao tác (Redo)'));
  }, [historyFuture, localTheme, t]);

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId);
    setIsDirty(true);
    setAutoSaveStatus('idle');
  };

  const handleSlugChange = (slug: string) => {
    setLocalSlug(slug);
    setIsDirty(true);
    setAutoSaveStatus('idle');
  };

  const handlePublicToggle = (pub: boolean) => {
    setIsPublic(pub);
    setIsDirty(true);
    setAutoSaveStatus('idle');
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
  }, [portfolioId, updatePortfolioMutation, localTheme, selectedTemplateId, localSlug, isPublic, t]);


  // Production Debounced Auto-save (fires 2000ms after user stops making edits)
  useEffect(() => {
    if (!isDirty || !autoSaveEnabled || !portfolioId) return;

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(async () => {
      setAutoSaveStatus('saving');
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
      } catch (err: any) {
        setAutoSaveStatus('idle');
      }
    }, 2000);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [localTheme, selectedTemplateId, localSlug, isPublic, isDirty, autoSaveEnabled, portfolioId, updatePortfolioMutation]);

  // Global hotkeys: Ctrl+S (Save), Ctrl+Z (Undo), Ctrl+Y / Ctrl+Shift+Z (Redo)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdKey = isMac ? e.metaKey : e.ctrlKey;

      if (cmdKey && e.key === 's') {
        e.preventDefault();
        handleSave();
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
  }, [localSlug, portfolio?.slug, isDirty, portfolioId, updatePortfolioMutation, localTheme, selectedTemplateId, isPublic, t]);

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

  // Active template lookup
  const currentTemplate =
    templates.find((t) => t.id === selectedTemplateId) ||
    portfolio.template ||
    templates[0] || {
      id: 'default',
      name: 'Minimalist Pro',
      category: 'TECH',
      description: 'Default Template',
      thumbnailUrl: null,
      layoutConfig: {},
      isDefault: true,
    };

  const activeSlug = localSlug || portfolio.slug;
  const cvTitle = portfolio.cv?.title || portfolio.cvTitle || t('portfolio.editor.linkedCv', 'Bản CV liên kết');

  return (
    <div className="h-screen w-screen flex flex-col bg-[#F4F4F6] overflow-hidden select-none">
      
      {/* Studio Unified Header */}
      <header className="h-14 bg-white border-b border-gray-200/90 px-4 sm:px-6 flex items-center justify-between z-30 shadow-2xs shrink-0">
        
        {/* Left: Brand + Breadcrumbs + Status */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/portfolios')}
            className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors shrink-0"
            title={t('portfolio.editor.backToList', 'Về danh sách Portfolio')}
          >
            <ArrowLeft size={18} />
          </button>

          {/* Logo Mark */}
          <div className="hidden sm:flex items-center gap-1.5 pr-2 border-r border-gray-200 shrink-0">
            <span className="font-serif italic font-bold text-base text-gray-900">Vitaezy</span>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-mono uppercase bg-blue-50 text-blue-700 font-semibold border border-blue-100">
              Studio
            </span>
          </div>

          {/* Title & Status Pills */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-bold text-xs sm:text-sm text-gray-900 truncate max-w-[160px] sm:max-w-xs">
              {cvTitle}
            </span>

            {/* Public/Private Pill */}
            <span
              className={`hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors ${
                isPublic
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-gray-100 text-gray-600 border border-gray-200'
              }`}
            >
              {isPublic ? <Globe size={10} className="text-emerald-600" /> : <Lock size={10} />}
              <span>{isPublic ? t('portfolio.statusPublic', 'Công khai') : t('portfolio.statusPrivate', 'Riêng tư')}</span>
            </span>

            {/* Undo / Redo Actions */}
            <div className="flex items-center border-l border-gray-200 pl-1.5 gap-0.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyPast.length === 0}
                className={`p-1 rounded-lg transition-colors ${
                  historyPast.length > 0 
                    ? 'text-gray-700 hover:bg-gray-100 cursor-pointer' 
                    : 'text-gray-300 cursor-not-allowed'
                }`}
                title="Undo (Ctrl+Z)"
              >
                <Undo2 size={15} />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyFuture.length === 0}
                className={`p-1 rounded-lg transition-colors ${
                  historyFuture.length > 0 
                    ? 'text-gray-700 hover:bg-gray-100 cursor-pointer' 
                    : 'text-gray-300 cursor-not-allowed'
                }`}
                title="Redo (Ctrl+Y)"
              >
                <Redo2 size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Center: Live URL Pill (Click to copy) */}
        {activeSlug && (
          <div className="hidden lg:flex items-center">
            <button
              type="button"
              onClick={handleCopyLink}
              className="group flex items-center gap-1.5 px-3 py-1 bg-gray-50 hover:bg-gray-100 border border-gray-200/80 rounded-full text-xs font-mono text-gray-600 hover:text-gray-900 transition-all shadow-2xs"
              title={t('portfolio.copyLink', 'Nhấp để sao chép liên kết')}
            >
              <Globe size={12} className="text-blue-600" />
              <span>vitaezy.com/p/{activeSlug}</span>
              {copied ? (
                <Check size={12} className="text-emerald-600 shrink-0 ml-1" />
              ) : (
                <Copy size={12} className="text-gray-400 group-hover:text-gray-700 shrink-0 ml-1" />
              )}
            </button>
          </div>
        )}

        {/* Right: Actions (Auto-save Status + Toggle + Open Live + Save Button + Lang/User) */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          
          {/* Auto-save Status Indicator */}
          {autoSaveStatus === 'saving' ? (
            <span className="hidden xl:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
              <RefreshCw size={11} className="animate-spin text-blue-600" />
              <span>{t('portfolio.editor.autoSaving', 'Tự động lưu...')}</span>
            </span>
          ) : isDirty ? (
            <span className="hidden xl:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span>{t('portfolio.editor.unsavedChanges', 'Chưa lưu')} (Ctrl+S)</span>
            </span>
          ) : lastSavedAt ? (
            <span className="hidden xl:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80">
              <Check size={11} className="text-emerald-600" />
              <span>{t('portfolio.editor.savedAt', 'Lưu lúc')} {lastSavedAt}</span>
            </span>
          ) : null}

          {/* Auto-save Toggle */}
          <button
            type="button"
            onClick={handleToggleAutoSave}
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-medium border transition-all ${
              autoSaveEnabled 
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800' 
                : 'bg-gray-100 border-gray-200 text-gray-500'
            }`}
            title={t('portfolio.editor.toggleAutoSave', 'Bật/Tắt chế độ tự động lưu thay đổi')}
          >
            <span className={`w-2 h-2 rounded-full ${autoSaveEnabled ? 'bg-emerald-500' : 'bg-gray-400'}`} />
            <span>Auto-save {autoSaveEnabled ? 'ON' : 'OFF'}</span>
          </button>

          
          {/* Open Live Tab Button */}
          {activeSlug && (
            <button
              type="button"
              onClick={handleOpenLiveTab}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 shadow-2xs transition-all cursor-pointer"
              title={isDirty ? t('portfolio.editor.savingBeforeLive', 'Lưu thay đổi và mở trang xem thực tế trên tab mới') : t('portfolio.editor.openLive', 'Mở trang xem thực tế')}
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
            <span>{t('portfolio.editor.btnSave', 'Lưu thay đổi')}</span>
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
      <div className="flex-1 flex overflow-hidden">
        {/* Left Inspector Sidebar Controls */}
        <PortfolioSettingsSidebar
          sections={portfolio.cv?.sections || []}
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
          cvTitle={cvTitle}
          userName={portfolio.userName || t('portfolio.editor.defaultCandidateName', 'Tên ứng viên')}
          targetPosition={portfolio.cv?.targetPosition || cvTitle}
          onSave={handleSave}
          isSaving={updatePortfolioMutation.isPending}
          isDirty={isDirty}
        />

        {/* Right Studio Canvas Live Preview */}
        {(() => {
          // Strictly check if template allows photos (e.g. Developer Dark and Corporate Classic ban photos)
          const templateAllowsPhoto = currentTemplate.layoutConfig?.showPhoto !== false;
          // STRICT: ONLY use avatar from CV! If CV has no photo, candidateAvatar MUST be null!
          const candidateAvatar = templateAllowsPhoto 
            ? (portfolio.userAvatar || null) 
            : null;
          // STRICT: Use candidate name from CV!
          const candidateName = portfolio.userName || t('portfolio.editor.defaultCandidateName', 'Tên ứng viên');
          const candidatePosition = portfolio.cv?.targetPosition || cvTitle;

          return (
            <PortfolioLivePreview
              sections={portfolio.cv?.sections || []}
              template={currentTemplate}
              themeConfig={localTheme}
              userName={candidateName}
              userAvatar={candidateAvatar}
              cvTitle={cvTitle}
              targetPosition={candidatePosition}
              slug={activeSlug}
              onOpenLiveTab={handleOpenLiveTab}
            />
          );
        })()}
      </div>
    </div>
  );
};
