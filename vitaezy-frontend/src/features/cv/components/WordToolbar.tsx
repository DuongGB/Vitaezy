import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useGuestCvStore, WordFont, WordFontSize, WordMargins, WordSectionSpacing, WordColumnRatio } from '../hooks/useGuestCvStore';
import { ProfessionType, PROFESSIONS } from '../utils/industryPresets';
import { printCvDocument } from '../utils/printCv';
import { notify } from '../../../shared/lib/notify';
import { SectionType } from '../../../types';
import { 
  Printer, 
  FileJson, 
  Sparkles, 
  UploadCloud, 
  Plus, 
  RotateCcw, 
  Columns, 
  AlignLeft, 
  AlignCenter, 
  AlignJustify, 
  ZoomIn, 
  ZoomOut, 
  Save, 
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Sliders,
  X
} from 'lucide-react';

export interface WordToolbarProps {
  onOpenImport: () => void;
  onOpenAi: () => void;
  onSaveCv: () => void;
  isSaving: boolean;
  saveButtonText?: string;
  variant?: 'docked' | 'card';
}

const WordToolbarComponent: React.FC<WordToolbarProps> = ({
  onOpenImport,
  onOpenAi,
  onSaveCv,
  isSaving,
  saveButtonText,
  variant = 'docked',
}) => {
  const { t } = useTranslation();

  // Fine-grained Zustand Selectors (Prevents re-renders during document editing)
  const profession = useGuestCvStore((s) => s.profession);
  const docFont = useGuestCvStore((s) => s.docFont);
  const docFontSize = useGuestCvStore((s) => s.docFontSize);
  const docMargins = useGuestCvStore((s) => s.docMargins);
  const docMarginTop = useGuestCvStore((s) => s.docMarginTop);
  const docMarginBottom = useGuestCvStore((s) => s.docMarginBottom);
  const docLayout = useGuestCvStore((s) => s.docLayout);
  const docColumnRatio = useGuestCvStore((s) => s.docColumnRatio);
  const docAlign = useGuestCvStore((s) => s.docAlign);
  const docLineHeight = useGuestCvStore((s) => s.docLineHeight);
  const sectionSpacing = useGuestCvStore((s) => s.sectionSpacing);
  const zoomLevel = useGuestCvStore((s) => s.zoomLevel);
  const showRuler = useGuestCvStore((s) => s.showRuler);

  const setProfession = useGuestCvStore((s) => s.setProfession);
  const setDocFont = useGuestCvStore((s) => s.setDocFont);
  const setDocFontSize = useGuestCvStore((s) => s.setDocFontSize);
  const setDocMargins = useGuestCvStore((s) => s.setDocMargins);
  const setDocMarginTop = useGuestCvStore((s) => s.setDocMarginTop);
  const setDocMarginBottom = useGuestCvStore((s) => s.setDocMarginBottom);
  const setDocLayout = useGuestCvStore((s) => s.setDocLayout);
  const setDocColumnRatio = useGuestCvStore((s) => s.setDocColumnRatio);
  const autoBalanceColumns = useGuestCvStore((s) => s.autoBalanceColumns);
  const setDocAlign = useGuestCvStore((s) => s.setDocAlign);
  const setDocLineHeight = useGuestCvStore((s) => s.setDocLineHeight);
  const setSectionSpacing = useGuestCvStore((s) => s.setSectionSpacing);
  const setZoomLevel = useGuestCvStore((s) => s.setZoomLevel);
  const setShowRuler = useGuestCvStore((s) => s.setShowRuler);
  const addSection = useGuestCvStore((s) => s.addSection);
  const resetToPreset = useGuestCvStore((s) => s.resetToPreset);

  const [isComponentMenuOpen, setIsComponentMenuOpen] = useState(false);
  const [isProfessionMenuOpen, setIsProfessionMenuOpen] = useState(false);
  const [isMarginPopoverOpen, setIsMarginPopoverOpen] = useState(false);

  // Horizontal Scroll state for Row 2 formatting tools
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 6);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 6);
  }, []);

  useEffect(() => {
    // Initial check and microtask/timeout to allow layout settling
    checkScroll();
    const timer = setTimeout(checkScroll, 100);
    const el = scrollContainerRef.current;
    if (!el) return () => clearTimeout(timer);

    el.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll);
    return () => {
      clearTimeout(timer);
      el.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [checkScroll, docLayout]);

  const handleScroll = useCallback((direction: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const scrollAmount = direction === 'left' ? -220 : 220;
    el.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  }, []);

  // Collapsible Ribbon State (persisted to localStorage)
  const [isRibbonCollapsed, setIsRibbonCollapsed] = useState(() => {
    try {
      return localStorage.getItem('vitaezy_word_ribbon_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const toggleRibbon = useCallback(() => {
    setIsRibbonCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('vitaezy_word_ribbon_collapsed', String(next));
      } catch {}
      return next;
    });
  }, []);

  const professionMenuRef = useRef<HTMLDivElement>(null);
  const componentMenuRef = useRef<HTMLDivElement>(null);
  const marginPopoverRef = useRef<HTMLDivElement>(null);
  const marginButtonRef = useRef<HTMLButtonElement>(null);

  // Click outside and Keyboard shortcuts (Ctrl+F1, Escape)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (professionMenuRef.current && !professionMenuRef.current.contains(target)) {
        setIsProfessionMenuOpen(false);
      }
      if (componentMenuRef.current && !componentMenuRef.current.contains(target)) {
        setIsComponentMenuOpen(false);
      }
      if (
        marginPopoverRef.current &&
        !marginPopoverRef.current.contains(target) &&
        marginButtonRef.current &&
        !marginButtonRef.current.contains(target)
      ) {
        setIsMarginPopoverOpen(false);
      }
    };

    const handleKeydown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'F1') {
        e.preventDefault();
        toggleRibbon();
      }
      if (e.key === 'Escape') {
        setIsProfessionMenuOpen(false);
        setIsComponentMenuOpen(false);
        setIsMarginPopoverOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeydown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeydown);
    };
  }, [toggleRibbon]);

  const handleAutoFitPage = useCallback(() => {
    setDocMargins('narrow');
    setDocMarginTop(48);
    setDocMarginBottom(48);
    setSectionSpacing('compact');
    notify.success(t('editor.autoFitSuccess', 'Đã tự động tối ưu lề & giãn cách để khít đẹp khổ giấy A4, loại bỏ khoảng thừa đáy!'));
  }, [setDocMargins, setDocMarginTop, setDocMarginBottom, setSectionSpacing, t]);

  const handleInsertComponent = useCallback((type: SectionType, title: string) => {
    let initialContent: Record<string, any> = { items: [] };

    if (type === 'EXPERIENCE') {
      initialContent = {
        items: [
          {
            id: `exp-${Date.now()}`,
            role: t('canvas.newRole', 'Chức danh mới'),
            company: t('canvas.newCompany', 'Tên công ty / Doanh nghiệp'),
            duration: '2023 - ' + t('common.present', 'Hiện tại'),
            description: t('canvas.newExperienceDesc', '• Đảm nhận và hoàn thành xuất sắc các mục tiêu chiến lược được giao.\n• Áp dụng quy trình chuẩn giúp tối ưu hóa hiệu suất làm việc 25%.'),
          },
        ],
      };
    } else if (type === 'EDUCATION') {
      initialContent = {
        items: [
          {
            id: `edu-${Date.now()}`,
            degree: t('canvas.newDegree', 'Tên bằng cấp / Chuyên ngành'),
            institution: t('canvas.newInstitution', 'Trường Đại học / Học viện'),
            year: '2019 - 2023',
            score: t('canvas.newScore', 'Tốt nghiệp loại Giỏi'),
          },
        ],
      };
    } else if (type === 'SKILL') {
      initialContent = {
        items: [
          {
            id: `sk-${Date.now()}-1`,
            name: t('canvas.newSkillCategory', 'Kỹ năng chuyên môn'),
            category: t('canvas.newSkillCategory', 'Kỹ năng chuyên môn'),
            description: '• TypeScript, ReactJS, Next.js, Tailwind CSS\n• State management, Clean Architecture, RESTful API Integration',
            level: 'Advanced',
          },
        ],
      };
    } else if (type === 'PROJECT') {
      initialContent = {
        items: [
          {
            id: `proj-${Date.now()}`,
            title: t('canvas.newProjectTitle', 'Tên dự án tiêu biểu'),
            role: t('canvas.newProjectRole', 'Vai trò đảm nhận chính'),
            link: 'https://example.com',
            description: t('canvas.newProjectDesc', 'Mô tả ngắn về bài toán, giải pháp và công nghệ được ứng dụng trong dự án.'),
          },
        ],
      };
    } else if (type === 'CERTIFICATION') {
      initialContent = {
        items: [
          {
            id: `cert-${Date.now()}`,
            name: t('canvas.newCertName', 'Chứng chỉ / Giải thưởng đạt được'),
            year: '2023',
          },
        ],
      };
    } else {
      initialContent = {
        items: [
          {
            id: `custom-${Date.now()}`,
            name: t('canvas.newCustomItemTitle', 'Mục tùy chỉnh mới'),
            year: '2024',
          },
        ],
      };
    }

    addSection(type, title, initialContent);
    setIsComponentMenuOpen(false);
    notify.success(t('editor.blockInserted', 'Đã thêm khối "{{title}}" vào tài liệu!', { title }));
  }, [addSection, t]);

  const handleExportJsonResume = useCallback(() => {
    const { personalInfo, targetPosition, sections } = useGuestCvStore.getState();

    const jsonResume = {
      $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
      basics: {
        name: personalInfo.fullName,
        label: targetPosition,
        image: personalInfo.avatarUrl || undefined,
        email: personalInfo.email,
        phone: personalInfo.phone,
        summary: personalInfo.summary,
        location: { address: personalInfo.location },
        profiles: [
          ...(personalInfo.website ? [{ network: 'Website', url: personalInfo.website }] : []),
          ...(personalInfo.github ? [{ network: 'GitHub', url: personalInfo.github }] : []),
          ...(personalInfo.linkedin ? [{ network: 'LinkedIn', url: personalInfo.linkedin }] : []),
        ],
      },
      work: sections
        .filter((s) => s.type === 'EXPERIENCE')
        .flatMap((s) => (s.content as any)?.items || [])
        .map((item: any) => ({
          name: item.company,
          position: item.role,
          startDate: item.duration?.split('-')?.[0]?.trim() || '',
          endDate: item.duration?.split('-')?.[1]?.trim() || '',
          summary: item.description,
        })),
      education: sections
        .filter((s) => s.type === 'EDUCATION')
        .flatMap((s) => (s.content as any)?.items || [])
        .map((item: any) => ({
          institution: item.institution,
          area: item.degree,
          studyType: 'Bachelor',
          score: item.score,
          endDate: item.year,
        })),
      skills: sections
        .filter((s) => s.type === 'SKILL')
        .flatMap((s) => (s.content as any)?.items || [])
        .map((item: any) => ({
          name: item.name,
          level: item.level || 'Advanced',
        })),
      projects: sections
        .filter((s) => s.type === 'PROJECT')
        .flatMap((s) => (s.content as any)?.items || [])
        .map((item: any) => ({
          name: item.title,
          description: item.description,
          role: item.role,
          url: item.link,
        })),
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(jsonResume, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `resume-${personalInfo.fullName.toLowerCase().replace(/\s+/g, '-') || 'vitaezy'}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }, []);

  const isDocked = variant === 'docked';

  return (
    <div
      role="toolbar"
      aria-label={t('editor.toolbarAriaLabel', 'Thanh công cụ định dạng CV')}
      className={
        isDocked
          ? "w-full bg-white border-b border-gray-200/90 shadow-2xs shrink-0 z-30 relative no-print overflow-visible"
          : "bg-white border border-[#EAEAEA] rounded-2xl shadow-sm mb-4 sticky top-4 z-30 no-print transition-all overflow-visible"
      }
    >
      {/* Top Menu Ribbon Bar */}
      <div
        className={`flex items-center justify-between gap-x-2 gap-y-2 text-xs overflow-visible relative flex-wrap sm:flex-nowrap ${
          isDocked ? "px-3 sm:px-6 py-1.5 border-b border-gray-100" : "px-3 py-2 border-b border-[#EAEAEA] rounded-t-2xl"
        }`}
      >
        {/* Left section: Document style & presets */}
        <div className={`flex items-center gap-1.5 shrink-0 flex-nowrap relative ${isProfessionMenuOpen || isComponentMenuOpen ? 'z-50' : 'z-10'}`}>
          {/* Preset Selector Dropdown */}
          <div className={`relative ${isProfessionMenuOpen ? 'z-50' : 'z-10'}`} ref={professionMenuRef}>
            <button
              type="button"
              onClick={() => setIsProfessionMenuOpen(!isProfessionMenuOpen)}
              aria-haspopup="listbox"
              aria-expanded={isProfessionMenuOpen}
              aria-label={t('editor.selectProfessionAria', 'Chọn mẫu ngành nghề')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] hover:bg-[#EAEAEA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors font-medium text-[#111111]"
            >
              <span>{t('editor.professionPrefix', 'Ngành: ')}<strong>{t(`templates.${profession.toLowerCase()}`, PROFESSIONS[profession].title)}</strong></span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>

            {isProfessionMenuOpen && (
              <div
                role="listbox"
                aria-label={t('editor.selectProfessionAria', 'Chọn mẫu ngành nghề')}
                className="absolute left-0 mt-1.5 w-64 bg-white border border-[#EAEAEA] rounded-xl shadow-xl p-1.5 z-50 animate-in fade-in-50 zoom-in-95 max-w-[calc(100vw-32px)] select-none"
              >
                {(Object.keys(PROFESSIONS) as ProfessionType[]).map((pKey) => (
                  <button
                    key={pKey}
                    type="button"
                    role="option"
                    aria-selected={profession === pKey}
                    onClick={() => {
                      setProfession(pKey);
                      setIsProfessionMenuOpen(false);
                      notify.success(t('editor.sectorChanged', 'Đã chuyển đổi sang mẫu ngành: {{profession}}', { profession: PROFESSIONS[pKey].title }));
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      profession === pKey ? 'bg-[#F7F6F3] font-semibold text-[#111111]' : 'hover:bg-[#FBFBFA] text-[#787774]'
                    }`}
                  >
                    <span className="font-medium text-[#111111]">{t(`templates.${pKey.toLowerCase()}`, PROFESSIONS[pKey].title)}</span>
                    <span className="text-[10px] text-[#787774] mt-0.5">{PROFESSIONS[pKey].badge}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="h-4 w-px bg-[#EAEAEA] mx-1" />

          {/* Add Component Menu */}
          <div className={`relative ${isComponentMenuOpen ? 'z-50' : 'z-10'}`} ref={componentMenuRef}>
            <button
              type="button"
              onClick={() => setIsComponentMenuOpen(!isComponentMenuOpen)}
              aria-haspopup="menu"
              aria-expanded={isComponentMenuOpen}
              aria-label={t('editor.insertBlockAria', 'Chèn khối nội dung vào CV')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111111] text-white hover:bg-[#2A2A2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('editor.insertBlock', 'Chèn Khối Nội Dung')}</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {isComponentMenuOpen && (
              <div
                role="menu"
                aria-label={t('editor.selectCvComponent', 'Chọn thành phần CV:')}
                className="absolute left-0 mt-1.5 w-56 bg-white border border-[#EAEAEA] rounded-xl shadow-xl p-1.5 z-50 space-y-0.5 text-xs animate-in fade-in-50 zoom-in-95 max-w-[calc(100vw-32px)] select-none"
              >
                <div className="px-2.5 py-1 text-[10px] uppercase font-bold text-[#787774] tracking-wider">
                  {t('editor.selectCvComponent', 'Chọn thành phần CV:')}
                </div>
                <button
                  onClick={() => handleInsertComponent('EXPERIENCE', t('cv.sections.experience', 'Kinh nghiệm làm việc'))}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F7F6F3] transition-colors text-[#111111]"
                >
                  {t('editor.blockExperience', '+ Khối Kinh nghiệm (Experience)')}
                </button>
                <button
                  onClick={() => handleInsertComponent('SKILL', t('cv.sections.skills', 'Kỹ năng chuyên môn'))}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F7F6F3] transition-colors text-[#111111]"
                >
                  {t('editor.blockSkill', '+ Khối Kỹ năng (Skills)')}
                </button>
                <button
                  onClick={() => handleInsertComponent('PROJECT', t('cv.sections.projects', 'Dự án thực tế'))}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F7F6F3] transition-colors text-[#111111]"
                >
                  {t('editor.blockProject', '+ Khối Dự án (Projects)')}
                </button>
                <button
                  onClick={() => handleInsertComponent('EDUCATION', t('cv.sections.education', 'Học vấn & Bằng cấp'))}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F7F6F3] transition-colors text-[#111111]"
                >
                  {t('editor.blockEducation', '+ Khối Học vấn (Education)')}
                </button>
                <button
                  onClick={() => handleInsertComponent('CERTIFICATION', t('cv.sections.certifications', 'Chứng chỉ & Giải thưởng'))}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F7F6F3] transition-colors text-[#111111]"
                >
                  {t('editor.blockCertification', '+ Khối Chứng chỉ (Certifications)')}
                </button>
                <button
                  onClick={() => handleInsertComponent('CUSTOM', t('cv.sections.custom', 'Khối tùy chỉnh'))}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#F7F6F3] transition-colors text-[#111111]"
                >
                  {t('editor.blockCustom', '+ Khối Tùy chỉnh (Custom Block)')}
                </button>
              </div>
            )}
          </div>

          <button
            onClick={onOpenImport}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] hover:bg-[#F7F6F3] transition-colors text-[#111111]"
            title={t('editor.importTitle', 'Import từ GitHub, File CV cũ hoặc LinkedIn')}
          >
            <UploadCloud className="w-3.5 h-3.5 text-[#111111]" />
            <span>{t('editor.importButton', 'Import')}</span>
          </button>

          <button
            onClick={onOpenAi}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] hover:bg-[#F7F6F3] transition-colors text-[#111111]"
            title={t('editor.aiAssistantTitle', 'Trợ lý AI viết lại & so khớp JD')}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#111111]" />
            <span>{t('editor.aiAssistant', 'Trợ lý AI')}</span>
          </button>
        </div>

        {/* Right Section: Save & Export Actions */}
        <div className="flex items-center gap-1.5 shrink-0 flex-nowrap relative z-0">
          <button
            type="button"
            onClick={printCvDocument}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] hover:bg-[#F7F6F3] transition-colors text-[#111111]"
            title={t('editor.printPdfTitle', 'In hoặc Lưu PDF (Ctrl+P)')}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t('editor.printPdf', 'In / PDF')}</span>
          </button>

          <button
            type="button"
            onClick={handleExportJsonResume}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] hover:bg-[#F7F6F3] transition-colors text-[#111111]"
            title={t('editor.jsonExportTitle', 'Tải tệp JSON Resume')}
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>{t('editor.jsonExport', 'JSON')}</span>
          </button>

          <button
            type="button"
            onClick={() => resetToPreset(profession)}
            className="p-1.5 text-[#787774] hover:text-[#111111] hover:bg-[#F7F6F3] rounded-lg transition-colors"
            title={t('editor.resetPreset', 'Khôi phục mẫu gốc')}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Strict Save Button */}
          <button
            type="button"
            onClick={onSaveCv}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#111111] text-white font-medium hover:bg-[#2C2C2C] transition-colors shadow-sm ml-1"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? t('editor.saving', 'Đang lưu...') : (saveButtonText || t('editor.saveToAccount', 'Lưu vào Tài khoản'))}</span>
          </button>

          {/* Ribbon Toggle Button (Ctrl+F1) */}
          <div className="h-4 w-px bg-[#EAEAEA] mx-0.5" />
          <button
            type="button"
            onClick={toggleRibbon}
            className={`p-1.5 rounded-lg border transition-colors flex items-center justify-center ${
              isRibbonCollapsed
                ? 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100 font-medium'
                : 'text-[#787774] hover:text-[#111111] hover:bg-[#F7F6F3] border-transparent'
            }`}
            title={isRibbonCollapsed ? t('editor.expandRibbon', 'Mở rộng thanh định dạng Ribbon (Ctrl+F1)') : t('editor.collapseRibbon', 'Thu gọn thanh định dạng Ribbon (Ctrl+F1)')}
            aria-label={isRibbonCollapsed ? t('editor.expandRibbon', 'Mở rộng thanh Ribbon') : t('editor.collapseRibbon', 'Thu gọn thanh Ribbon')}
          >
            {isRibbonCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Formatting & Word Controls Bar (Second Ribbon) */}
      {!isRibbonCollapsed && (
        <div
          className={`flex items-center justify-between gap-2 text-xs bg-[#FBFBFA] transition-all duration-150 animate-in fade-in-50 ${
            isDocked ? "px-3 sm:px-6 py-1" : "px-3 py-1.5 rounded-b-2xl"
          }`}
        >
          {/* Left: Scrollable Formatting Controls container with Scroll Nav Buttons */}
          <div className="relative flex-1 min-w-0 flex items-center">
            {/* Left Scroll Chevron */}
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => handleScroll('left')}
                className="absolute left-0 z-30 h-6 w-6 rounded-full bg-white/95 border border-slate-300 shadow-md flex items-center justify-center text-slate-700 hover:text-blue-600 hover:border-blue-400 transition-all cursor-pointer shrink-0"
                title={t('common.scrollLeft', 'Cuộn sang trái')}
                aria-label={t('common.scrollLeft', 'Cuộn sang trái')}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Scrollable Container */}
            <div 
              ref={scrollContainerRef}
              onWheel={(e) => {
                if (e.deltaY && scrollContainerRef.current) {
                  scrollContainerRef.current.scrollLeft += e.deltaY;
                }
              }}
              className="flex-1 min-w-0 overflow-x-auto no-scrollbar touch-pan-x overscroll-x-contain"
            >
              <div className="flex items-center gap-1.5 w-max py-0.5 px-0.5">
                {/* Font Family Selector */}
                <select
                  value={docFont}
                  onChange={(e) => setDocFont(e.target.value as WordFont)}
                  className="h-7 px-2 border border-[#EAEAEA] rounded-md bg-white text-[#111111] text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 max-w-[135px]"
                  title={t('editor.fontTitle', 'Phông chữ văn bản')}
                  aria-label={t('editor.fontTitle', 'Phông chữ văn bản')}
                >
                  <option value="serif">{t('editor.fontSerif', 'Newsreader (Serif)')}</option>
                  <option value="sans">{t('editor.fontSans', 'Plus Jakarta (Sans)')}</option>
                  <option value="mono">{t('editor.fontMono', 'JetBrains (Mono)')}</option>
                </select>

                {/* Font Size */}
                <select
                  value={docFontSize}
                  onChange={(e) => setDocFontSize(e.target.value as WordFontSize)}
                  className="h-7 px-2 border border-[#EAEAEA] rounded-md bg-white text-[#111111] text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 max-w-[110px]"
                  title={t('editor.sizeTitle', 'Cỡ chữ')}
                  aria-label={t('editor.sizeTitle', 'Cỡ chữ')}
                >
                  <option value="10pt">{t('editor.size10pt', '10pt (Nhỏ)')}</option>
                  <option value="11pt">{t('editor.size11pt', '11pt (Chuẩn)')}</option>
                  <option value="12pt">{t('editor.size12pt', '12pt (Rộng)')}</option>
                </select>

                {/* Line Height (Khoảng cách dòng) */}
                <select
                  value={docLineHeight || '1.5'}
                  onChange={(e) => setDocLineHeight(e.target.value)}
                  className="h-7 px-2 border border-[#EAEAEA] rounded-md bg-white text-[#111111] text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 max-w-[90px]"
                  title={t('editor.lineHeightTitle', 'Khoảng cách dòng (Line height)')}
                  aria-label={t('editor.lineHeightTitle', 'Khoảng cách dòng')}
                >
                  <option value="1.3">1.3x</option>
                  <option value="1.5">1.5x (Chuẩn)</option>
                  <option value="1.6">1.6x</option>
                  <option value="1.8">1.8x</option>
                </select>

                <div className="h-4 w-px bg-[#EAEAEA] mx-0.5 shrink-0" />

                {/* Alignment */}
                <div className="flex items-center border border-[#EAEAEA] rounded-md overflow-hidden bg-white shrink-0">
                  <button
                    type="button"
                    onClick={() => setDocAlign('left')}
                    className={`p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${docAlign === 'left' ? 'bg-[#EAEAEA] text-[#111111]' : 'text-[#787774] hover:bg-[#F7F6F3]'}`}
                    title={t('editor.alignLeft', 'Căn trái')}
                    aria-label={t('editor.alignLeft', 'Căn trái')}
                  >
                    <AlignLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDocAlign('center')}
                    className={`p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${docAlign === 'center' ? 'bg-[#EAEAEA] text-[#111111]' : 'text-[#787774] hover:bg-[#F7F6F3]'}`}
                    title={t('editor.alignCenter', 'Căn giữa')}
                    aria-label={t('editor.alignCenter', 'Căn giữa')}
                  >
                    <AlignCenter className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDocAlign('justify')}
                    className={`p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${docAlign === 'justify' ? 'bg-[#EAEAEA] text-[#111111]' : 'text-[#787774] hover:bg-[#F7F6F3]'}`}
                    title={t('editor.alignJustify', 'Căn đều 2 bên')}
                    aria-label={t('editor.alignJustify', 'Căn đều 2 bên')}
                  >
                    <AlignJustify className="w-3 h-3" />
                  </button>
                </div>

                <div className="h-4 w-px bg-[#EAEAEA] mx-0.5 shrink-0" />

                {/* Layout Column Toggle */}
                <div className="flex items-center border border-[#EAEAEA] rounded-md overflow-hidden bg-white text-[11px] shrink-0">
                  <button
                    type="button"
                    onClick={() => setDocLayout('single')}
                    className={`px-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${docLayout === 'single' ? 'bg-[#111111] text-white font-semibold' : 'text-[#787774] hover:bg-[#F7F6F3]'}`}
                    title={t('editor.layoutSingleTooltip', 'Bố cục 1 cột (Chuẩn ATS)')}
                  >
                    {t('editor.layoutSingle', '1 Cột (ATS)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDocLayout('two-column')}
                    className={`px-2 py-1 transition-colors flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${docLayout === 'two-column' ? 'bg-[#111111] text-white font-semibold' : 'text-[#787774] hover:bg-[#F7F6F3]'}`}
                    title={t('editor.layoutTwoColumnTooltip', 'Bố cục 2 cột (Modern)')}
                  >
                    <Columns className="w-3 h-3" />
                    <span>{t('editor.layoutTwoColumn', '2 Cột (Modern)')}</span>
                  </button>
                </div>

                {/* Two-column options: Ratio & Auto-balance */}
                {docLayout === 'two-column' && (
                  <div className="flex items-center gap-1 shrink-0 animate-in fade-in duration-200">
                    <select
                      value={docColumnRatio || '35-65'}
                      onChange={(e) => setDocColumnRatio(e.target.value as WordColumnRatio)}
                      className="h-7 px-2 border border-[#EAEAEA] rounded-md bg-white text-[#111111] text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 max-w-[130px] shrink-0"
                      title={t('editor.columnRatioTitle', 'Tỷ lệ phân chia 2 cột')}
                    >
                      <option value="35-65">35% / 65% (Sidebar Trái)</option>
                      <option value="50-50">50% / 50% (Cân bằng)</option>
                      <option value="65-35">65% / 35% (Sidebar Phải)</option>
                      <option value="30-70">30% / 70% (Sidebar Gọn)</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        autoBalanceColumns();
                        notify.success(t('editor.autoBalanceSuccess', 'Đã tự động cân bằng chiều cao 2 cột CV!'));
                      }}
                      className="h-7 px-2 flex items-center gap-1 border border-indigo-200 bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 rounded-md text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer shrink-0"
                      title={t('editor.autoBalanceTooltip', 'Tự động tính toán và phân bổ khối để cân bằng chiều cao 2 cột')}
                    >
                      <Sparkles className="w-3 h-3 text-indigo-600" />
                      <span>{t('editor.autoBalance', 'Cân bằng cột')}</span>
                    </button>
                  </div>
                )}

                <div className="h-4 w-px bg-[#EAEAEA] mx-0.5 shrink-0" />

                {/* Margins */}
                <select
                  value={docMargins}
                  onChange={(e) => setDocMargins(e.target.value as WordMargins)}
                  className="h-7 px-2 border border-[#EAEAEA] rounded-md bg-white text-[#111111] text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 min-w-[125px] shrink-0"
                  title={t('editor.marginTitle', 'Căn lề trang')}
                  aria-label={t('editor.marginTitle', 'Căn lề trang')}
                >
                  <option value="normal">{t('editor.marginNormal', 'Chuẩn (2.0 cm)')}</option>
                  <option value="narrow">{t('editor.marginNarrow', 'Hẹp (1.2 cm)')}</option>
                  <option value="wide">{t('editor.marginWide', 'Rộng (2.5 cm)')}</option>
                </select>

                {/* Section Spacing */}
                <select
                  value={sectionSpacing}
                  onChange={(e) => setSectionSpacing(e.target.value as WordSectionSpacing)}
                  className="h-7 px-2 border border-[#EAEAEA] rounded-md bg-white text-[#111111] text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 min-w-[110px] shrink-0"
                  title={t('editor.sectionSpacingTitle', 'Khoảng cách giữa các khối (Section spacing)')}
                  aria-label={t('editor.sectionSpacingTitle', 'Khoảng cách giữa các khối')}
                >
                  <option value="compact">{t('editor.spacingCompact', 'Gọn (10px)')}</option>
                  <option value="normal">{t('editor.spacingNormal', 'Chuẩn (16px)')}</option>
                  <option value="relaxed">{t('editor.spacingRelaxed', 'Rộng (24px)')}</option>
                </select>

                {/* Custom Top/Bottom Margin Adjuster Button & Popover */}
                <div className="relative flex items-center gap-1.5 shrink-0">
                  <button
                    ref={marginButtonRef}
                    type="button"
                    onClick={() => setIsMarginPopoverOpen(!isMarginPopoverOpen)}
                    aria-haspopup="dialog"
                    aria-expanded={isMarginPopoverOpen}
                    aria-label={t('editor.customMarginsTooltip', 'Tùy chỉnh khoảng cách lề trên và lề dưới')}
                    className="h-7 px-2 border border-[#EAEAEA] rounded-md bg-white hover:bg-slate-50 text-[#111111] text-xs font-medium flex items-center gap-1.5 transition-colors shadow-2xs shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    title={t('editor.customMarginsTooltip', 'Tùy chỉnh khoảng cách lề trên và lề dưới (cm / px)')}
                  >
                    <ArrowUpDown className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="text-[10px] text-blue-700 font-mono bg-blue-50 px-1 py-0.5 rounded font-semibold border border-blue-200/60">
                      {(docMarginTop / 37.8).toFixed(1)}/{(docMarginBottom / 37.8).toFixed(1)} cm
                    </span>
                  </button>

                  {/* Quick Auto-Fit Page Button */}
                  <button
                    type="button"
                    onClick={handleAutoFitPage}
                    className="h-7 px-2 border border-blue-200 rounded-md bg-blue-50/80 hover:bg-blue-100 text-blue-700 text-xs font-medium flex items-center gap-1 transition-colors shadow-2xs shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    title={t('editor.autoFitA4Tooltip', 'Tự động căn chỉnh lề và khoảng cách khối để vừa vặn khổ A4, không thừa khoảng cách đáy')}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>{t('editor.autoFitA4', 'Tối ưu lề A4')}</span>
                  </button>

                {isMarginPopoverOpen && createPortal(
                  <div
                    ref={marginPopoverRef}
                    role="dialog"
                    aria-label={t('editor.marginModalTitle', 'Căn khoảng cách lề Trên & Dưới (Word)')}
                    style={{
                      position: 'fixed',
                      top: marginButtonRef.current
                        ? Math.min(marginButtonRef.current.getBoundingClientRect().bottom + 8, window.innerHeight - 440)
                        : 100,
                      left: marginButtonRef.current
                        ? Math.max(16, Math.min(marginButtonRef.current.getBoundingClientRect().left, window.innerWidth - 336))
                        : 16,
                      zIndex: 99999,
                    }}
                    className="w-80 bg-white border border-slate-300 rounded-xl shadow-2xl p-4 text-slate-800 animate-in fade-in zoom-in-95 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b pb-2">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900">
                        <Sliders className="w-4 h-4 text-blue-600" />
                        <span>{t('editor.marginModalTitle', 'Căn khoảng cách lề Trên & Dưới (Word)')}</span>
                      </div>
                      <button
                        onClick={() => setIsMarginPopoverOpen(false)}
                        className="text-slate-400 hover:text-slate-700 p-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* 1. TOP MARGIN */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">{t('editor.topMarginLabel', 'Lề Trên (Top Margin):')}</span>
                        <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {(docMarginTop / 37.8).toFixed(1)} cm ({docMarginTop}px)
                        </span>
                      </div>
                      <input
                        type="range"
                        min="36"
                        max="130"
                        step="2"
                        value={docMarginTop}
                        onChange={(e) => setDocMarginTop(Number(e.target.value))}
                        className="w-full accent-blue-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                      />
                      <div className="flex items-center gap-1">
                        {[
                          { label: '1.0 cm', val: 38 },
                          { label: '1.5 cm', val: 56 },
                          { label: '2.0 cm', val: 76 },
                          { label: '2.2 cm', val: 84 },
                          { label: '2.5 cm', val: 96 },
                        ].map((p) => (
                          <button
                            key={p.label}
                            onClick={() => setDocMarginTop(p.val)}
                            className={`flex-1 py-1 rounded text-[10px] font-medium border transition-colors ${
                              Math.abs(docMarginTop - p.val) <= 4
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 2. BOTTOM MARGIN */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">{t('editor.bottomMarginLabel', 'Lề Dưới (Bottom Margin):')}</span>
                        <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {(docMarginBottom / 37.8).toFixed(1)} cm ({docMarginBottom}px)
                        </span>
                      </div>
                      <input
                        type="range"
                        min="36"
                        max="130"
                        step="2"
                        value={docMarginBottom}
                        onChange={(e) => setDocMarginBottom(Number(e.target.value))}
                        className="w-full accent-blue-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                      />
                      <div className="flex items-center gap-1">
                        {[
                          { label: '1.0 cm', val: 38 },
                          { label: '1.5 cm', val: 56 },
                          { label: '2.0 cm', val: 76 },
                          { label: '2.2 cm', val: 84 },
                          { label: '2.5 cm', val: 96 },
                        ].map((p) => (
                          <button
                            key={p.label}
                            onClick={() => setDocMarginBottom(p.val)}
                            className={`flex-1 py-1 rounded text-[10px] font-medium border transition-colors ${
                              Math.abs(docMarginBottom - p.val) <= 4
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quick 1-click Presets */}
                    <div className="pt-2 border-t space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-700">{t('editor.smartPresetsLabel', 'Mẫu lề thông minh (1-Click):')}</div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          onClick={() => {
                            setDocMargins('narrow');
                            setDocMarginTop(48);
                            setDocMarginBottom(48);
                            setSectionSpacing('compact');
                            setIsMarginPopoverOpen(false);
                            notify.success(t('editor.presetAppliedFit', 'Đã áp dụng mẫu: Khít A4 (1.2 cm, Giãn khối gọn)'));
                          }}
                          className="text-left p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-[11px] transition-colors"
                        >
                          <div className="font-semibold text-slate-800">{t('editor.presetFitA4', 'Khít A4 (1.2 cm)')}</div>
                          <div className="text-[9px] text-slate-500">{t('editor.presetFitA4Desc', 'Giãn gọn 10px, tối ưu 1 trang')}</div>
                        </button>
                        <button
                          onClick={() => {
                            setDocMargins('normal');
                            setDocMarginTop(84);
                            setDocMarginBottom(84);
                            setSectionSpacing('normal');
                            setIsMarginPopoverOpen(false);
                            notify.success(t('editor.presetAppliedWord', 'Đã áp dụng mẫu: Chuẩn Word (2.2 cm, Giãn chuẩn 16px)'));
                          }}
                          className="text-left p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-[11px] transition-colors"
                        >
                          <div className="font-semibold text-slate-800">{t('editor.presetWord', 'Chuẩn Word (2.2 cm)')}</div>
                          <div className="text-[9px] text-slate-500">{t('editor.presetWordDesc', 'Lề 2.2cm, giãn chuẩn 16px')}</div>
                        </button>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center justify-between pt-2 border-t text-xs">
                      <button
                        onClick={() => {
                          setDocMarginBottom(docMarginTop);
                        }}
                        className="text-blue-600 hover:text-blue-800 font-medium text-[11px]"
                      >
                        {t('editor.syncBottomWithTop', 'Đồng bộ Lề dưới = Lề trên')}
                      </button>
                      <button
                        onClick={() => {
                          setDocMarginTop(84);
                          setDocMarginBottom(84);
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-medium text-[11px]"
                      >
                        {t('editor.resetToStandard', 'Về chuẩn (2.2 cm)')}
                      </button>
                    </div>
                  </div>,
                  document.body
                )}
              </div>
            </div>
          </div>

          {/* Right Scroll Chevron */}
            {canScrollRight && (
              <button
                type="button"
                onClick={() => handleScroll('right')}
                className="absolute right-0 z-30 h-6 w-6 rounded-full bg-white/95 border border-slate-300 shadow-md flex items-center justify-center text-slate-700 hover:text-blue-600 hover:border-blue-400 transition-all cursor-pointer shrink-0"
                title={t('common.scrollRight', 'Cuộn sang phải xem thêm công cụ')}
                aria-label={t('common.scrollRight', 'Cuộn sang phải xem thêm công cụ')}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right: Fixed & Separated Ruler & Zoom Controls (CAN NEVER OVERLAP) */}
          <div className="flex items-center gap-2 shrink-0 pl-2.5 border-l border-[#EAEAEA] bg-[#FBFBFA]">
            <label className="flex items-center gap-1 text-[11px] text-[#787774] cursor-pointer select-none shrink-0">
              <input
                type="checkbox"
                checked={showRuler}
                onChange={(e) => setShowRuler(e.target.checked)}
                className="rounded border-[#EAEAEA] text-[#111111] focus:ring-0"
              />
              <span>{t('editor.ruler', 'Thước kẻ')}</span>
            </label>

            <div className="flex items-center border border-[#EAEAEA] rounded-md overflow-hidden bg-white shrink-0">
              <button
                type="button"
                onClick={() => setZoomLevel(Math.max(80, zoomLevel - 10))}
                className="p-1.5 text-[#787774] hover:bg-[#F7F6F3]"
                title={t('editor.zoomOut', 'Thu nhỏ')}
              >
                <ZoomOut className="w-3 h-3" />
              </button>
              <span className="px-1.5 text-[11px] font-mono text-[#111111]">{zoomLevel}%</span>
              <button
                type="button"
                onClick={() => setZoomLevel(Math.min(130, zoomLevel + 10))}
                className="p-1.5 text-[#787774] hover:bg-[#F7F6F3]"
                title={t('editor.zoomIn', 'Phóng to')}
              >
                <ZoomIn className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const WordToolbar = React.memo(WordToolbarComponent);
