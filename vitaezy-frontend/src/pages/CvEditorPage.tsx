import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCvEditor } from '../features/cv/hooks/useCvEditor';
import { useAutoSave } from '../features/cv/hooks/useAutoSave';
import { SortableSectionList } from '../features/cv/components/SortableSectionList';
import { AddSectionModal } from '../features/cv/components/AddSectionModal';
import { SaveIndicator } from '../features/cv/components/SaveIndicator';
import { Button } from '../shared/ui/Button';
import { 
  ArrowLeft, 
  Plus, 
  History, 
  Download, 
  Globe, 
  LayoutList, 
  FileText, 
  Sparkles, 
  Brain, 
  Printer, 
  ChevronDown
} from 'lucide-react';
import { Section, SectionType, CvStatus } from '../types';
import { VersionHistoryPanel } from '../features/export/components/VersionHistoryPanel';
import { ExportDialog } from '../features/export/components/ExportDialog';
import { JdMatchPanel } from '../features/ai/components/JdMatchPanel';
import { SkillSuggestModal } from '../features/ai/components/SkillSuggestModal';
import { WordDocumentCanvas } from '../features/cv/components/WordDocumentCanvas';
import { WordToolbar } from '../features/cv/components/WordToolbar';
import { WordRuler } from '../features/cv/components/WordRuler';
import { MultiSourceImportModal } from '../features/cv/components/MultiSourceImportModal';
import { GuestAiAssistant } from '../features/ai/components/GuestAiAssistant';
import { CvHeaderEditorCard } from '../features/cv/components/CvHeaderEditorCard';
import { printCvDocument } from '../features/cv/utils/printCv';
import { useGuestCvStore } from '../features/cv/hooks/useGuestCvStore';
import { createDefaultItemForType } from '../features/cv/utils/sectionDataHelper';
import { notify } from '../shared/lib/notify';
import { usePortfolios } from '../features/portfolio/hooks/usePortfolio';
import { CreatePortfolioModal } from '../features/portfolio/components/CreatePortfolioModal';
import { LanguageSwitcher } from '../shared/components/LanguageSwitcher';
import { useAuth } from '../features/auth/hooks/useAuth';
import { LoadingSpinner } from '../shared/ui/LoadingSpinner';

export const CvEditorPage: React.FC = () => {
  const { t } = useTranslation();
  const { cvId } = useParams<{ cvId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  
  const { 
    cv, 
    isLoading, 
    updateCv, 
    addSection, 
    updateSection, 
    deleteSection, 
    reorderSections 
  } = useCvEditor(cvId!);

  const initialView = searchParams.get('view') === 'blocks' ? 'blocks' : 'word';
  const [viewMode, setViewMode] = useState<'word' | 'blocks'>(initialView);

  const [localTitle, setLocalTitle] = useState('');
  const [localTarget, setLocalTarget] = useState('');
  const [localStatus, setLocalStatus] = useState<CvStatus>('DRAFT');
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const [isVersionPanelOpen, setIsVersionPanelOpen] = useState(false);
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [isPortfolioModalOpen, setIsPortfolioModalOpen] = useState(false);
  const [isJdMatchOpen, setIsJdMatchOpen] = useState(false);
  const [isSkillSuggestOpen, setIsSkillSuggestOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  const [isSavingToBackend, setIsSavingToBackend] = useState(false);
  const [aiMenuOpen, setAiMenuOpen] = useState(false);
  const aiMenuRef = useRef<HTMLDivElement>(null);

  const { data: portfolios = [] } = usePortfolios();
  const existingPortfolio = portfolios.find((p) => p.cvId === cvId);

  const handleOpenPortfolio = () => {
    if (existingPortfolio) {
      navigate(`/portfolios/${existingPortfolio.id}/edit`);
    } else {
      setIsPortfolioModalOpen(true);
    }
  };

  // Close AI dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (aiMenuRef.current && !aiMenuRef.current.contains(event.target as Node)) {
        setAiMenuOpen(false);
      }
    };
    if (aiMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [aiMenuOpen]);

  const personalInfo = useGuestCvStore((state) => state.personalInfo);
  const loadedCvIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (cv && loadedCvIdRef.current !== cv.id) {
      loadedCvIdRef.current = cv.id;
      setLocalTitle(cv.title);
      setLocalTarget(cv.targetPosition || '');
      setLocalStatus(cv.status || 'DRAFT');

      // Auto-sync into Word Canvas store so A4 preview renders the exact CV data immediately
      const store = useGuestCvStore.getState();
      store.updateTitle(cv.title);
      if (cv.targetPosition) {
        store.updateTargetPosition(cv.targetPosition);
      }

      // Sync personalInfo from CV into store if present
      if (cv.personalInfo && Object.keys(cv.personalInfo).length > 0) {
        store.updatePersonalInfo(cv.personalInfo);
      }

      if (cv.sections && cv.sections.length > 0) {
        store.importDraftSections(cv.sections, true);
      }
    }
  }, [cv?.id]);

  const guestSections = useGuestCvStore((state) => state.sections);
  const docLayout = useGuestCvStore((state) => state.docLayout);

  const { isSaving, isDirty, lastSaved } = useAutoSave(
    { title: localTitle, targetPosition: localTarget, status: localStatus, personalInfo, sections: guestSections },
    async (data) => {
      if (!cv) return;
      const titleChanged = data.title !== cv.title;
      const targetChanged = data.targetPosition !== (cv.targetPosition || '');
      const statusChanged = data.status !== cv.status;
      const infoChanged = JSON.stringify(data.personalInfo || {}) !== JSON.stringify(cv.personalInfo || {});

      if (titleChanged || targetChanged || statusChanged || infoChanged) {
        await updateCv({
          title: data.title,
          targetPosition: data.targetPosition,
          status: data.status,
          personalInfo: data.personalInfo,
        });
      }

      // Check and persist section updates (including column and isUserPinned changes)
      for (const guestSec of data.sections) {
        const enrichedContent = {
          ...guestSec.content,
          ...(guestSec.column ? { column: guestSec.column } : {}),
          ...(guestSec.isUserPinned !== undefined ? { isUserPinned: guestSec.isUserPinned } : {}),
        };
        if (guestSec.id) {
          const existing = cv.sections.find((s) => s.id === guestSec.id);
          if (existing) {
            const hasChanged = JSON.stringify(existing.content) !== JSON.stringify(enrichedContent) || existing.title !== guestSec.title;
            if (hasChanged) {
              await updateSection({
                sectionId: existing.id,
                data: {
                  title: guestSec.title,
                  content: enrichedContent,
                },
              });
            }
          }
        }
      }
    },
    1500
  );

  const handleSaveCv = useCallback(async () => {
    if (!cv) return;
    setIsSavingToBackend(true);
    const toastId = notify.loading(t('editor.saving', 'Đang lưu CV vào tài khoản...'));
    try {
      const store = useGuestCvStore.getState();

      // 1. Update CV general info & personalInfo
      await updateCv({
        title: store.title || localTitle || cv.title,
        targetPosition: (store.targetPosition || localTarget || cv.targetPosition) ?? undefined,
        status: localStatus,
        personalInfo: store.personalInfo,
      });

      // 2. Synchronize sections with Backend
      for (const guestSec of store.sections) {
        const enrichedContent = {
          ...guestSec.content,
          ...(guestSec.column ? { column: guestSec.column } : {}),
          ...(guestSec.isUserPinned !== undefined ? { isUserPinned: guestSec.isUserPinned } : {}),
        };

        if (guestSec.id) {
          const existing = cv.sections.find((s) => s.id === guestSec.id);
          if (existing) {
            await updateSection({
              sectionId: existing.id,
              data: {
                title: guestSec.title,
                content: enrichedContent,
              },
            });
            continue;
          }
        }
        const existingByType = cv.sections.find((s) => s.type === guestSec.type);
        if (existingByType) {
          await updateSection({
            sectionId: existingByType.id,
            data: {
              title: guestSec.title,
              content: enrichedContent,
            },
          });
        } else {
          await addSection({
            type: guestSec.type,
            title: guestSec.title,
            content: enrichedContent,
          });
        }
      }

      // Handle deletions
      for (const existing of cv.sections) {
        const stillExists = store.sections.some(
          (s) => (s.id && s.id === existing.id) || s.type === existing.type
        );
        if (!stillExists) {
          await deleteSection(existing.id);
        }
      }

      notify.success(t('editor.saveSuccessToast', 'Đã lưu CV vào tài khoản thành công!'), { id: toastId });
    } catch (err: any) {
      notify.error(
        t('editor.saveErrorToast', 'Lỗi khi lưu vào máy chủ: ') + (err.message || 'Vui lòng thử lại sau'),
        { id: toastId }
      );
    } finally {
      setIsSavingToBackend(false);
    }
  }, [cv, localTitle, localTarget, localStatus, updateCv, updateSection, addSection, deleteSection, t]);

  // Global hotkey Ctrl+S / Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSaveCv();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSaveCv]);

  const handleAddSection = (type: SectionType) => {
    const starterItems = createDefaultItemForType(type);
    addSection(
      { 
        type, 
        title: type.charAt(0) + type.slice(1).toLowerCase(), 
        content: { items: starterItems } 
      },
      {
        onSuccess: () => {
          notify.success(t('editor.addSectionSuccess', 'Đã thêm khối nội dung mới vào CV!'));
        },
        onError: () => {
          notify.error(t('editor.addSectionError', 'Không thể thêm khối nội dung. Vui lòng thử lại!'));
        },
      }
    );
  };

  const handleReorder = (newSections: any[]) => {
    const items = newSections.map(s => ({ sectionId: s.id, orderIndex: s.orderIndex }));
    reorderSections(items);
  };

  const handleDuplicateSection = (section: Section) => {
    addSection({
      type: section.type,
      title: `${section.title} (Bản sao)`,
      content: JSON.parse(JSON.stringify(section.content || {}))
    }, {
      onSuccess: () => notify.success(t('editor.duplicateSectionSuccess', { title: section.title, defaultValue: `Đã nhân bản khối "${section.title}"!` })),
      onError: () => notify.error(t('editor.duplicateSectionError', 'Không thể nhân bản khối. Vui lòng thử lại!')),
    });
  };

  const handleAiPolishSection = (section: Section) => {
    if (section.type === 'SKILL') {
      setIsSkillSuggestOpen(true);
    } else {
      setIsJdMatchOpen(true);
    }
  };

  const syncToWordCanvas = () => {
    if (cv) {
      const store = useGuestCvStore.getState();
      store.updateTitle(localTitle || cv.title);
      if (localTarget || cv.targetPosition) {
        store.updateTargetPosition(localTarget || cv.targetPosition || '');
      }
      if (cv.sections && cv.sections.length > 0) {
        store.importDraftSections(cv.sections, true);
      }
    }
  };

  const handleSwitchToWord = () => {
    syncToWordCanvas();
    setViewMode('word');
    setSearchParams({});
  };

  const handleSwitchToBlocks = () => {
    if (cv && cv.sections) {
      const store = useGuestCvStore.getState();
      cv.sections.forEach((sec) => {
        const guestSec = store.sections.find((s) => s.id === sec.id || s.type === sec.type);
        if (guestSec && (guestSec.content as any)?.items) {
          updateSection({ 
            sectionId: sec.id, 
            data: { 
              content: {
                ...guestSec.content,
                ...(guestSec.column ? { column: guestSec.column } : {}),
                ...(guestSec.isUserPinned !== undefined ? { isUserPinned: guestSec.isUserPinned } : {}),
              }
            } 
          });
        }
      });
    }
    setViewMode('blocks');
    setSearchParams({ view: 'blocks' });
  };

  const handleToggleSectionColumn = (sectionId: string) => {
    if (!cv) return;
    const targetSec = cv.sections.find((s) => s.id === sectionId);
    if (!targetSec) return;
    const currentCol = (targetSec.content as any)?.column || (['SKILL', 'EDUCATION', 'CERTIFICATION'].includes(targetSec.type) ? 'left' : 'right');
    const newCol: 'left' | 'right' = currentCol === 'left' ? 'right' : 'left';
    
    // 1. Update in backend API
    updateSection({
      sectionId,
      data: {
        content: {
          ...targetSec.content,
          column: newCol,
          isUserPinned: true,
        },
      },
    });

    // 2. Update in GuestCvStore for Word canvas parity
    const store = useGuestCvStore.getState();
    const storeIdx = store.sections.findIndex((s) => s.id === sectionId || s.type === targetSec.type);
    if (storeIdx !== -1) {
      store.moveSectionToColumn(storeIdx, newCol);
    }

    notify.success(
      newCol === 'left'
        ? t('canvas.movedToLeftSuccess', 'Đã chuyển sang Cột Trái')
        : t('canvas.movedToRightSuccess', 'Đã chuyển sang Cột Phải')
    );
  };

  const handleExportPdfA4 = () => {
    notify.info(t('editor.exportPdfNotice', 'Đang mở hộp thoại in / xuất PDF khổ A4 chuẩn Word...'));
    syncToWordCanvas();
    if (viewMode !== 'word') {
      setViewMode('word');
      setTimeout(() => {
        printCvDocument();
      }, 300);
    } else {
      printCvDocument();
    }
  };

  if (isLoading || !cv) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#FBFBFA] gap-3">
        <LoadingSpinner size="lg" className="text-blue-600" />
        <p className="text-xs font-mono text-gray-500">{t('editor.loadingStudio', 'Đang khởi tạo CV Studio...')}</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-[#F4F4F6] overflow-hidden select-none print:h-auto print:w-auto print:overflow-visible print:bg-white">
      
      {/* Studio Unified Header 56px */}
      <header className="h-14 bg-white border-b border-gray-200/90 px-3 sm:px-6 flex items-center justify-between z-30 shadow-2xs shrink-0 no-print">
        
        {/* Left: Back + Brand mark + Editable Title/Target + Status */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1 max-w-xl">
          <button 
            type="button"
            onClick={() => navigate('/cvs')}
            className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors shrink-0"
            title={t('editor.backToCvList', 'Về danh sách Hồ sơ CV')}
          >
            <ArrowLeft size={18} />
          </button>

          {/* Logo Mark */}
          <div className="hidden sm:flex items-center gap-1.5 pr-3 border-r border-gray-200 shrink-0">
            <span className="font-serif italic font-bold text-base text-gray-900">Vitaezy</span>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-mono uppercase bg-blue-50 text-blue-700 font-semibold border border-blue-100">
              CV Studio
            </span>
          </div>
          
          {/* Inline Editable Title, Target and Live Status */}
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={localTitle}
                onChange={(e) => setLocalTitle(e.target.value)}
                className="text-xs sm:text-sm font-bold text-gray-900 bg-transparent hover:bg-gray-100/70 focus:bg-white focus:ring-1 focus:ring-blue-300 rounded px-1.5 py-0.5 outline-none w-full max-w-[200px] sm:max-w-xs transition-all tracking-tight"
                placeholder={t('editor.cvTitlePlaceholder', 'Tiêu đề CV (VD: CV Senior Engineer)')}
              />
              
              {/* Status Pill Switcher */}
              <select 
                value={localStatus}
                onChange={(e) => setLocalStatus(e.target.value as CvStatus)}
                className={`text-[10px] font-semibold uppercase tracking-wider rounded-full px-2 py-0.5 border outline-none cursor-pointer transition-colors ${
                  localStatus === 'PUBLISHED'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : localStatus === 'ARCHIVED'
                    ? 'bg-gray-100 text-gray-600 border-gray-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
                title={t('editor.changeStatusTitle', 'Thay đổi trạng thái tài liệu')}
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-gray-500 px-1.5 min-w-0">
              <input
                type="text"
                value={localTarget}
                onChange={(e) => setLocalTarget(e.target.value)}
                className="text-[11px] text-gray-500 hover:text-gray-800 bg-transparent hover:bg-gray-100/70 focus:bg-white focus:ring-1 focus:ring-blue-300 rounded outline-none transition-all flex-1 min-w-[80px] max-w-[160px] truncate"
                placeholder={t('editor.targetPositionPlaceholder', 'Vị trí mục tiêu...')}
              />
              <span className="text-gray-300 shrink-0 hidden sm:inline">•</span>
              <div className="shrink-0 flex items-center">
                <SaveIndicator isSaving={isSaving} isDirty={isDirty} lastSaved={lastSaved} />
              </div>
            </div>
          </div>
        </div>

        {/* Center: View Mode Switcher (Pill Style) */}
        <div className="hidden md:flex items-center bg-[#F4F4F6] p-0.5 rounded-full border border-gray-200/80 shadow-2xs">
          <button
            type="button"
            onClick={handleSwitchToWord}
            className={`px-3 py-1 text-xs font-medium rounded-full transition-all flex items-center gap-1.5 ${
              viewMode === 'word' 
                ? 'bg-white text-blue-600 shadow-2xs font-semibold' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
            title={t('editor.wordEditorTooltip', 'Giao diện Soạn thảo Word chuẩn A4 WYSIWYG')}
          >
            <FileText size={13} />
            <span>{t('editor.wordEditorTab', 'Soạn thảo Word')}</span>
          </button>
          <button
            type="button"
            onClick={handleSwitchToBlocks}
            className={`px-3 py-1 text-xs font-medium rounded-full transition-all flex items-center gap-1.5 ${
              viewMode === 'blocks' 
                ? 'bg-white text-gray-900 shadow-2xs font-semibold' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
            title={t('editor.blocksEditorTooltip', 'Chế độ soạn thảo theo từng khối form')}
          >
            <LayoutList size={13} />
            <span>{t('editor.blocksEditorTab', 'Soạn thảo khối')}</span>
          </button>
        </div>

        {/* Right: Actions Toolbar & User Meta */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          
          {/* AI Tools Popover */}
          <div className="relative" ref={aiMenuRef}>
            <button
              type="button"
              onClick={() => setAiMenuOpen(!aiMenuOpen)}
              className="flex items-center gap-1.5 text-xs font-medium text-purple-700 bg-purple-50/70 border border-purple-200/80 hover:bg-purple-100/80 rounded-xl px-2.5 py-1.5 h-8 transition-colors shadow-2xs"
              title={t('editor.aiStudioTitle', 'Công cụ trí tuệ nhân tạo hỗ trợ CV')}
            >
              <Sparkles size={13} className="text-purple-600" />
              <span className="hidden lg:inline">AI Studio</span>
              <ChevronDown size={12} className="text-purple-500 opacity-70" />
            </button>
            
            {aiMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 z-50 animate-in fade-in-50 zoom-in-95 duration-100">
                <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-gray-400 border-b border-gray-100">
                  {t('editor.aiCvAssistance', 'AI CV Assistance')}
                </div>
                <button 
                  type="button"
                  onClick={() => { setIsJdMatchOpen(true); setAiMenuOpen(false); }}
                  className="w-full text-left px-3.5 py-2.5 text-xs text-gray-700 hover:bg-purple-50 hover:text-purple-700 flex items-center gap-2.5 transition-colors"
                >
                  <Brain size={15} className="text-purple-600 shrink-0" />
                  <div>
                    <div className="font-medium">{t('editor.matchJd', 'Match Job Description')}</div>
                    <div className="text-[10px] text-gray-400">{t('editor.matchJdDesc', 'Đối chiếu yêu cầu công việc')}</div>
                  </div>
                </button>
                <button 
                  type="button"
                  onClick={() => { setIsSkillSuggestOpen(true); setAiMenuOpen(false); }}
                  className="w-full text-left px-3.5 py-2.5 text-xs text-gray-700 hover:bg-purple-50 hover:text-purple-700 flex items-center gap-2.5 transition-colors"
                >
                  <Sparkles size={15} className="text-purple-600 shrink-0" />
                  <div>
                    <div className="font-medium">{t('editor.suggestSkills', 'Suggest Skills')}</div>
                    <div className="text-[10px] text-gray-400">{t('editor.suggestSkillsDesc', 'Gợi ý kỹ năng chuyên sâu')}</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Linked Portfolio Studio Action */}
          <button 
            type="button"
            onClick={handleOpenPortfolio} 
            className="flex items-center gap-1.5 text-xs font-medium text-blue-700 bg-blue-50/70 border border-blue-200/80 hover:bg-blue-100/80 rounded-xl px-2.5 py-1.5 h-8 transition-colors shadow-2xs"
            title={existingPortfolio ? t('editor.openPortfolioTooltip', 'Mở trang chỉnh sửa Portfolio của CV này') : t('editor.createPortfolioTooltip', 'Tạo Portfolio mới từ bản CV này')}
          >
            <Globe size={13} className="text-blue-600" />
            <span className="hidden xl:inline">{existingPortfolio ? t('editor.editPortfolio', 'Sửa Portfolio') : t('editor.createPortfolio', 'Tạo Portfolio')}</span>
          </button>

          {/* Version History */}
          <button 
            type="button"
            onClick={() => setIsVersionPanelOpen(true)} 
            className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 border border-gray-200/80 rounded-xl h-8 w-8 flex items-center justify-center transition-colors shadow-2xs"
            title={t('editor.versionHistoryTooltip', 'Lịch sử các phiên bản')}
          >
            <History size={14} />
          </button>

          {/* Print / Export A4 (Primary Dark) */}
          <button 
            type="button"
            onClick={handleExportPdfA4} 
            className="flex items-center gap-1.5 text-xs font-semibold bg-[#111111] hover:bg-[#2A2A2A] text-white rounded-xl px-3 py-1.5 h-8 transition-all shadow-2xs"
            title={t('editor.exportPdfTooltip', 'In hoặc Lưu dạng PDF khổ A4 chuẩn Word (Ctrl+P)')}
          >
            <Printer size={13} />
            <span className="hidden sm:inline">{t('editor.exportPdf', 'Xuất PDF')}</span>
          </button>

          {/* Export JSON / More */}
          <button 
            type="button"
            onClick={() => setIsExportDialogOpen(true)} 
            className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 border border-gray-200/80 rounded-xl h-8 w-8 flex items-center justify-center transition-colors shadow-2xs"
            title={t('editor.exportOtherTooltip', 'Xuất file JSON Resume hoặc định dạng khác')}
          >
            <Download size={14} />
          </button>

          {/* Language Switcher */}
          <div className="hidden sm:block border-l border-gray-200 pl-2">
            <LanguageSwitcher variant="toggle" />
          </div>

          {/* User Avatar */}
          {user && (
            <div className="shrink-0 pl-1">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-7 h-7 rounded-full border border-gray-200 object-cover"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-bold">
                  {user.name?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Docked Word Ribbon Toolbar (Snaps flush under header) */}
      {viewMode === 'word' && (
        <WordToolbar
          variant="docked"
          onOpenImport={() => setIsImportModalOpen(true)}
          onOpenAi={() => setIsAiAssistantOpen(true)}
          onSaveCv={handleSaveCv}
          isSaving={isSavingToBackend || isSaving}
          saveButtonText={t('common.saveChanges', t('common.save', 'Lưu thay đổi'))}
        />
      )}

      {/* Main Studio Canvas Workspace */}
      <main className={`flex-1 overflow-y-auto overscroll-y-contain scroll-smooth ${
        viewMode === 'word'
          ? 'py-5 px-2 sm:px-6 lg:px-8 bg-[#F4F4F6] bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:16px_16px]'
          : 'py-8 px-4 bg-[#FBFBFA]'
      } print:p-0 print:m-0 print:overflow-visible print:bg-white print:block`}>
        
        {viewMode === 'word' ? (
          <div className="max-w-6xl mx-auto print:max-w-none print:w-full print:p-0 print:m-0 print:block">
            {/* 1. Word Document Ruler */}
            <WordRuler />

            {/* 2. Word A4 Document Canvas with Inline Editing */}
            <WordDocumentCanvas />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-5">
            {/* Header Profile, Avatar & Summary Editor */}
            <CvHeaderEditorCard onTargetPositionChange={(newTarget) => setLocalTarget(newTarget)} />

            {cv.sections.length === 0 ? (
              <div className="text-center py-20 bg-white border-2 border-dashed border-[#EAEAEA] rounded-2xl shadow-xs p-8">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
                  <FileText size={24} />
                </div>
                <h3 className="text-base font-serif font-bold text-gray-900 mb-1">{t('editor.emptySectionsTitle', 'Chưa có khối nội dung nào')}</h3>
                <p className="text-xs text-gray-500 mb-5 max-w-sm mx-auto">
                  {t('editor.emptySectionsDesc', 'Khởi tạo bản CV chuyên nghiệp bằng cách thêm các mục học vấn, kinh nghiệm làm việc hoặc kỹ năng.')}
                </p>
                <Button 
                  onClick={() => setIsAddSectionOpen(true)} 
                  className="bg-[#111111] hover:bg-[#2A2A2A] text-white px-5 py-2 rounded-xl text-xs font-semibold shadow-xs inline-flex items-center"
                >
                  <Plus size={15} className="mr-1.5" /> {t('editor.addSection', 'Thêm khối nội dung')}
                </Button>
              </div>
            ) : (
              <>
                <SortableSectionList 
                  sections={cv.sections.sort((a, b) => a.orderIndex - b.orderIndex)} 
                  onReorder={handleReorder}
                  onUpdate={(id, data) => updateSection({ sectionId: id, data })}
                  onDelete={deleteSection}
                  onDuplicate={handleDuplicateSection}
                  onAiPolish={handleAiPolishSection}
                  docLayout={docLayout}
                  onToggleColumn={handleToggleSectionColumn}
                />
                
                <div className="mt-8 flex justify-center pb-12">
                  <button 
                    type="button"
                    onClick={() => setIsAddSectionOpen(true)}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-full border-2 border-dashed border-gray-300 hover:border-[#111111] text-xs font-semibold text-gray-600 hover:text-gray-900 bg-white hover:bg-gray-50 shadow-2xs transition-all"
                  >
                    <Plus size={15} />
                    <span>{t('editor.addSectionPrompt', 'Thêm khối nội dung (Section)')}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* Modals & Slide-over Panels */}
      <AddSectionModal 
        isOpen={isAddSectionOpen} 
        onClose={() => setIsAddSectionOpen(false)} 
        onSelect={handleAddSection} 
      />

      {isVersionPanelOpen && (
        <VersionHistoryPanel
          cvId={cvId!}
          isOpen={isVersionPanelOpen}
          onClose={() => setIsVersionPanelOpen(false)}
        />
      )}

      {isExportDialogOpen && (
        <ExportDialog
          cvId={cvId!}
          isOpen={isExportDialogOpen}
          onClose={() => setIsExportDialogOpen(false)}
        />
      )}

      {isJdMatchOpen && (
        <JdMatchPanel
          cvId={cvId!}
          onClose={() => setIsJdMatchOpen(false)}
        />
      )}

      {isSkillSuggestOpen && (
        <SkillSuggestModal
          existingSkills={cv.sections.filter(s => s.type === 'SKILL').flatMap(s => (s.content as any).items?.map((i: any) => i.name) || [])}
          onAddSkill={(skill) => {
            const skillSection = cv.sections.find(s => s.type === 'SKILL');
            if (skillSection) {
              const currentItems = (skillSection.content as any).items || [];
              updateSection({
                sectionId: skillSection.id,
                data: {
                  content: {
                    ...skillSection.content,
                    items: [...currentItems, { id: crypto.randomUUID(), name: skill, level: 'Beginner' }]
                  }
                }
              });
            } else {
              addSection({
                type: 'SKILL',
                title: 'Skills',
                content: { items: [{ id: crypto.randomUUID(), name: skill, level: 'Beginner' }] }
              });
            }
            setIsSkillSuggestOpen(false);
          }}
          onClose={() => setIsSkillSuggestOpen(false)}
        />
      )}

      <CreatePortfolioModal
        isOpen={isPortfolioModalOpen}
        onClose={() => setIsPortfolioModalOpen(false)}
        defaultCvId={cvId}
      />

      {/* Word Studio Modals */}
      <MultiSourceImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />

      <GuestAiAssistant
        isOpen={isAiAssistantOpen}
        onClose={() => setIsAiAssistantOpen(false)}
      />
    </div>
  );
};
