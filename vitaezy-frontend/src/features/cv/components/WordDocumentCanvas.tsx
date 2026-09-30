import React, { useState, useRef, useEffect, useCallback, useMemo, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { useGuestCvStore, WordBorderStyle } from '../hooks/useGuestCvStore';
import { notify } from '../../../shared/lib/notify';
import { 
  Trash2, 
  Plus, 
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  Award,
  BookOpen,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Link2,
  RemoveFormatting,
  Highlighter,
  Keyboard,
  X,
  FileText,
  Palette,
  Minus,
  Camera,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Copy
} from 'lucide-react';
import { WordCropMarks } from './WordCropMarks';
import { computeWordPages, A4_PAGE_HEIGHT_PX } from '../utils/wordPaginationEngine';
import { printCvDocument } from '../utils/printCv';

// BORDER STYLES PRESETS
const BORDER_STYLE_CONFIG: Record<WordBorderStyle, { label: string; borderClass: string; cssStyle: React.CSSProperties }> = {
  solid: { label: 'Nét liền (Chuẩn)', borderClass: 'border-b-2', cssStyle: { borderBottomStyle: 'solid', borderBottomWidth: '2px' } },
  double: { label: 'Nét đôi (Harvard / ATS)', borderClass: 'border-b-4', cssStyle: { borderBottomStyle: 'double', borderBottomWidth: '4px' } },
  dashed: { label: 'Nét đứt (Modern)', borderClass: 'border-b-2', cssStyle: { borderBottomStyle: 'dashed', borderBottomWidth: '2px' } },
  dotted: { label: 'Nét chấm (Creative)', borderClass: 'border-b-2', cssStyle: { borderBottomStyle: 'dotted', borderBottomWidth: '2px' } },
  none: { label: 'Không đường kẻ', borderClass: 'border-b-0', cssStyle: { borderBottomStyle: 'none' } },
};

// COLOR PALETTES FOR WORD CUSTOMIZATION
const BORDER_COLORS = [
  { name: 'Classic Black', value: '#111111', bgClass: 'bg-[#111111]' },
  { name: 'Corporate Navy', value: '#1e3a8a', bgClass: 'bg-blue-900' },
  { name: 'Slate Gray', value: '#475569', bgClass: 'bg-slate-600' },
  { name: 'Burgundy Executive', value: '#881337', bgClass: 'bg-rose-900' },
  { name: 'Emerald Forest', value: '#047857', bgClass: 'bg-emerald-700' },
  { name: 'Royal Blue', value: '#2563eb', bgClass: 'bg-blue-600' },
];

/**
 * Rich ContentEditable block for multi-line description or summary.
 * Preserves caret position while typing, synchronizes onBlur and onInput debounce.
 */
interface RichEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  onOpenLinkDialog?: () => void;
}

const WordRichEditor: React.FC<RichEditorProps> = ({
  value,
  onChange,
  placeholder,
  className = '',
  onOpenLinkDialog,
}) => {
  const { t } = useTranslation();
  const editorRef = useRef<HTMLDivElement>(null);
  const isComposingRef = useRef(false);

  // Initialize innerHTML once or when changed externally (not during user typing)
  useEffect(() => {
    if (!editorRef.current) return;
    const currentHtml = editorRef.current.innerHTML;
    // Only update if different and not currently focused
    if (document.activeElement !== editorRef.current && currentHtml !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current && !isComposingRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const ctrlKey = isMac ? e.metaKey : e.ctrlKey;

    // 1. COMBINED SHORTCUTS WITH CTRL + SHIFT
    if (ctrlKey && e.shiftKey) {
      const key = e.key.toLowerCase();
      // Ctrl + Shift + L -> Bullet List (Unordered List)
      if (key === 'l') {
        e.preventDefault();
        document.execCommand('insertUnorderedList', false);
        handleInput();
        return;
      }
      // Ctrl + Shift + 7 (or &) -> Numbered List (Ordered List)
      if (e.key === '7' || e.key === '&' || e.code === 'Digit7') {
        e.preventDefault();
        document.execCommand('insertOrderedList', false);
        handleInput();
        return;
      }
    }

    // 2. STANDARD CTRL SHORTCUTS (WITHOUT SHIFT)
    if (ctrlKey && !e.shiftKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          document.execCommand('bold', false);
          handleInput();
          break;
        case 'i':
          e.preventDefault();
          document.execCommand('italic', false);
          handleInput();
          break;
        case 'u':
          e.preventDefault();
          document.execCommand('underline', false);
          handleInput();
          break;
        case 'k':
          e.preventDefault();
          if (onOpenLinkDialog) {
            onOpenLinkDialog();
          } else {
            notify.prompt({
              title: t('canvas.insertHyperlink', 'Chèn liên kết (Hyperlink)'),
              description: t('canvas.insertHyperlinkDesc', 'Nhập đường dẫn trang web (URL):'),
              defaultValue: 'https://',
              placeholder: 'https://...',
              confirmText: t('canvas.insertHyperlink', 'Chèn liên kết'),
              cancelText: t('common.cancel', 'Hủy'),
              onConfirm: (url) => {
                editorRef.current?.focus();
                document.execCommand('createLink', false, url);
                handleInput();
                notify.success(t('canvas.insertHyperlinkSuccess', 'Đã chèn liên kết Hyperlink!'));
              },
            });
          }
          break;
        case 'l':
          e.preventDefault();
          document.execCommand('justifyLeft', false);
          handleInput();
          break;
        case 'e':
          e.preventDefault();
          document.execCommand('justifyCenter', false);
          handleInput();
          break;
        case 'r':
          e.preventDefault();
          document.execCommand('justifyRight', false);
          handleInput();
          break;
        case 'j':
          e.preventDefault();
          document.execCommand('justifyFull', false);
          handleInput();
          break;
        case 'z':
          // Let native undo occur, update on next tick
          setTimeout(handleInput, 0);
          break;
        case 'y':
          e.preventDefault();
          document.execCommand('redo', false);
          handleInput();
          break;
        case 'p':
          e.preventDefault();
          printCvDocument();
          break;
        case ' ':
        case '\\':
          e.preventDefault();
          document.execCommand('removeFormat', false);
          handleInput();
          break;
        default:
          if (e.code === 'Space') {
            e.preventDefault();
            document.execCommand('removeFormat', false);
            handleInput();
          }
          break;
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        document.execCommand('outdent', false);
      } else {
        document.execCommand('indent', false);
      }
      handleInput();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    if (!text) return;
    // Production Sanitization: Escape HTML entities, convert newlines to <br> to preserve layout without allowing XSS
    const formatted = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\r?\n/g, '<br>');
    document.execCommand('insertHTML', false, formatted);
    handleInput();
  };

  return (
    <div
      ref={editorRef}
      contentEditable
      suppressContentEditableWarning
      onInput={handleInput}
      onBlur={handleInput}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      onCompositionStart={() => { isComposingRef.current = true; }}
      onCompositionEnd={() => {
        isComposingRef.current = false;
        handleInput();
      }}
      data-placeholder={placeholder}
      className={`word-rich-editable outline-none focus:bg-blue-50/30 rounded p-1 transition-colors min-h-[1.5em] leading-relaxed empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 empty:before:italic empty:before:pointer-events-none ${className}`}
    />
  );
};

interface WordEditableFieldProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  multiline?: boolean;
  align?: 'left' | 'right';
  title?: string;
  style?: React.CSSProperties;
  inline?: boolean;
  onBlur?: () => void;
}

/**
 * Auto-wrapping editable text field for Microsoft Word ATS canvas.
 * - Prevents text clipping/truncation in narrow columns or long text.
 * - Naturally wraps words onto multiple lines like Microsoft Word.
 * - Preserves IME typing composition for Vietnamese without jumping caret.
 * - Works 100% in print & PDF export without scrollbars or input field borders.
 */
const WordEditableField: React.FC<WordEditableFieldProps> = ({
  value = '',
  onChange,
  placeholder = '',
  className = '',
  multiline = false,
  align = 'left',
  title,
  style,
  inline = false,
  onBlur,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isComposingRef = useRef(false);

  // Sync external changes (e.g. language translation, undo, store load) without disrupting active typing
  useEffect(() => {
    if (!ref.current) return;
    if (document.activeElement !== ref.current) {
      const currentText = ref.current.innerText || '';
      const targetText = value || '';
      if (currentText !== targetText) {
        ref.current.innerText = targetText;
      }
    }
  }, [value]);

  const handleInput = () => {
    if (ref.current && !isComposingRef.current) {
      const raw = ref.current.innerText || '';
      const text = multiline ? raw : raw.replace(/\r?\n/g, ' ');
      if (!text.trim()) {
        ref.current.innerHTML = '';
      }
      onChange(text);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      ref.current?.blur();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const plainText = e.clipboardData.getData('text/plain');
    const sanitized = multiline ? plainText : plainText.replace(/\r?\n/g, ' ');
    document.execCommand('insertText', false, sanitized);
  };

  const handleBlurInternal = () => {
    if (ref.current) {
      const raw = ref.current.innerText || '';
      const text = multiline ? raw.trim() : raw.replace(/\r?\n/g, ' ').trim();
      if (!text) {
        ref.current.innerHTML = '';
      }
      onChange(text);
    }
    if (onBlur) {
      onBlur();
    }
  };

  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onInput={handleInput}
      onBlur={handleBlurInternal}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      onCompositionStart={() => { isComposingRef.current = true; }}
      onCompositionEnd={() => {
        isComposingRef.current = false;
        handleInput();
      }}
      data-placeholder={placeholder}
      title={title}
      style={style}
      className={`word-editable-field outline-none focus:bg-blue-50/50 rounded px-0.5 transition-colors break-words [overflow-wrap:anywhere] leading-snug cursor-text empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 empty:before:italic empty:before:pointer-events-none ${
        inline ? 'inline-block align-baseline' : 'block'
      } ${align === 'right' ? 'text-right' : 'text-left'} ${className}`}
    >
      {value || ''}
    </div>
  );
};

export const WordDocumentCanvas: React.FC = () => {
  const { t, i18n } = useTranslation();
  const {
    targetPosition,
    personalInfo,
    sections,
    docFont,
    docFontSize,
    docMargins,
    docMarginTop,
    docMarginBottom,
    docLayout,
    docColumnRatio,
    docAlign,
    docLineHeight,
    sectionSpacing,
    zoomLevel,
    headerBorderStyle,
    headerBorderColor,
    updateTargetPosition,
    updatePersonalInfo,
    updateSection,
    deleteSection,
    moveSection,
    moveSectionToColumn,
    reorderSectionInDocument,
    duplicateSection,
    reorderSectionItem,
    setHeaderBorderStyle,
    setHeaderBorderColor,
    setDocLineHeight,
    setSectionSpacing,
    setZoomLevel,
    translateCvToLanguage,
  } = useGuestCvStore();

  // Dynamic Spacing classes according to sectionSpacing
  const sectionGapClass = 
    sectionSpacing === 'compact' ? 'space-y-2.5' :
    sectionSpacing === 'relaxed' ? 'space-y-6' : 'space-y-4';

  const itemGapClass = 
    sectionSpacing === 'compact' ? 'space-y-2' :
    sectionSpacing === 'relaxed' ? 'space-y-4.5' : 'space-y-3';

  const sectionPaddingClass = 
    sectionSpacing === 'compact' ? 'p-1.5 -mx-1.5' :
    sectionSpacing === 'relaxed' ? 'p-3 -mx-3' : 'p-2.5 -mx-2.5';

  const headerTitleMbClass = 
    sectionSpacing === 'compact' ? 'mb-2' :
    sectionSpacing === 'relaxed' ? 'mb-4' : 'mb-3';

  const headerDividerClass = 
    sectionSpacing === 'compact' ? 'my-2.5' :
    sectionSpacing === 'relaxed' ? 'my-5' : 'my-3.5';

  // Dynamic column spans according to docColumnRatio
  const leftColSpan = 
    docColumnRatio === '50-50' ? 'col-span-6' :
    docColumnRatio === '65-35' ? 'col-span-8' :
    docColumnRatio === '30-70' ? 'col-span-3' : 'col-span-4';

  const rightColSpan = 
    docColumnRatio === '50-50' ? 'col-span-6' :
    docColumnRatio === '65-35' ? 'col-span-4' :
    docColumnRatio === '30-70' ? 'col-span-9' : 'col-span-8';

  // Auto-translate ALL CV content (titles, target position, summaries, roles, skills, education) when language switches (vi <-> en)
  const prevLangRef = useRef(i18n.language && i18n.language.startsWith('en') ? 'en' : 'vi');

  useEffect(() => {
    const currentLang = i18n.language && i18n.language.startsWith('en') ? 'en' : 'vi';
    if (prevLangRef.current !== currentLang) {
      prevLangRef.current = currentLang;
      translateCvToLanguage(currentLang);
    }
  }, [i18n.language, translateCvToLanguage]);

  // Production Performance: Deferred value for non-blocking concurrent layout calculation while typing
  const deferredPersonalInfo = useDeferredValue(personalInfo);
  const deferredSections = useDeferredValue(sections);

  // Microsoft Word Discrete Multi-Page Partitioning Engine
  const pages = useMemo(() => {
    return computeWordPages(deferredPersonalInfo, deferredSections, { 
      docFontSize, 
      docMargins, 
      docMarginTop, 
      docMarginBottom, 
      docLayout,
      docColumnRatio,
      docLineHeight,
      sectionSpacing,
    });
  }, [deferredPersonalInfo, deferredSections, docFontSize, docMargins, docMarginTop, docMarginBottom, docLayout, docColumnRatio, docLineHeight, sectionSpacing]);

  const totalPages = pages.length;
  const isSinglePage = totalPages === 1;

  // Floating Mini-Toolbar State
  const [floatingToolbarPos, setFloatingToolbarPos] = useState<{ top: number; left: number } | null>(null);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const savedSelectionRangeRef = useRef<Range | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      notify.error(t('cvHeader.avatarSizeError', 'Dung lượng ảnh vượt quá 10MB! Vui lòng chọn ảnh nhỏ hơn.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Production Image Optimization: Downscale to standard 300 DPI portrait dimension (max 480x600)
        // Reduces a 5MB raw image to ~40KB - 80KB, completely eliminating QuotaExceededError in localStorage
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 480;
        const MAX_HEIGHT = 600;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          updatePersonalInfo({ avatarUrl: event.target?.result as string });
          notify.success(t('cvHeader.avatarUpdateSuccess', 'Đã cập nhật ảnh đại diện vào CV!'));
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.88);
        updatePersonalInfo({ avatarUrl: compressedBase64 });
        notify.success(t('cvHeader.avatarUpdateSuccess', 'Đã cập nhật ảnh đại diện vào CV!'));
      };
      img.onerror = () => {
        notify.error(t('cvHeader.avatarReadError', 'Không thể đọc file ảnh. Vui lòng thử lại!'));
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = () => {
      notify.error(t('cvHeader.avatarReadError', 'Không thể đọc file ảnh. Vui lòng thử lại!'));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Word Shortcuts Modal
  const [isShortcutModalOpen, setIsShortcutModalOpen] = useState(false);
  // Word Style Customization Popover
  const [isCustomStyleOpen, setIsCustomStyleOpen] = useState(false);

  // Quick Notification Toast
  const showToast = (msg: string) => {
    notify.info(msg);
  };

  // Font mapping
  const fontClass = 
    docFont === 'serif' ? 'font-serif' :
    docFont === 'mono' ? 'font-mono' : 'font-sans';

  // Font size mapping
  const sizeStyle = {
    fontSize: docFontSize === '10pt' ? '13px' : docFontSize === '12pt' ? '16px' : '14.5px',
    lineHeight: docLineHeight || '1.6',
  };

  // Margins mapping (Authentic Microsoft Word Margins)
  const sideMarginPx = docMargins === 'narrow' ? 48 : docMargins === 'wide' ? 96 : 72;

  // Alignment mapping
  const alignClass = 
    docAlign === 'center' ? 'text-center' :
    docAlign === 'justify' ? 'text-justify' : 'text-left';

  // Section Header Border Style
  const borderMeta = BORDER_STYLE_CONFIG[headerBorderStyle || 'solid'];
  const headerBorderCustomStyle: React.CSSProperties = {
    ...borderMeta.cssStyle,
    borderBottomColor: headerBorderColor || '#111111',
  };

  // Inline Handlers for Section Items
  const handleItemChange = (sectionIdx: number, itemIdx: number, field: string, val: string) => {
    const sec = sections[sectionIdx];
    if (!sec) return;
    const items = [...((sec.content as any)?.items || [])];
    if (items[itemIdx]) {
      items[itemIdx] = { ...items[itemIdx], [field]: val };
      updateSection(sectionIdx, { content: { items } });
    }
  };

  const handleAddItem = (sectionIdx: number) => {
    const sec = sections[sectionIdx];
    if (!sec) return;
    const items = [...((sec.content as any)?.items || [])];

    if (sec.type === 'EXPERIENCE') {
      items.push({
        id: `exp-${Date.now()}`,
        role: t('canvas.rolePlaceholder', 'Chức danh mới...'),
        company: t('canvas.companyPlaceholder', 'Tên công ty / Doanh nghiệp...'),
        duration: t('canvas.durationDefault', '2023 - Hiện tại'),
        description: t('canvas.experienceDescDefault', '• Đảm nhận vai trò then chốt và hoàn thành xuất sắc các mục tiêu.\n• Áp dụng kỹ thuật tối ưu hóa giúp nâng cao năng suất 25%.'),
      });
    } else if (sec.type === 'SKILL') {
      items.push({
        id: `sk-${Date.now()}`,
        name: t('canvas.newSkillCategory', 'Kỹ năng mới'),
        category: t('canvas.newSkillCategory', 'Kỹ năng mới'),
        description: t('canvas.skillDescDefault', 'Chi tiết kỹ năng, công nghệ...'),
        level: 'Advanced',
      });
    } else if (sec.type === 'EDUCATION') {
      items.push({
        id: `edu-${Date.now()}`,
        degree: t('canvas.degreePlaceholder', 'Bằng cấp / Ngành học...'),
        institution: t('canvas.institutionPlaceholder', 'Tên trường / Học viện...'),
        year: '2020 - 2024',
        score: t('canvas.scorePlaceholder', 'Xếp loại: Giỏi / GPA 3.6'),
      });
    } else if (sec.type === 'PROJECT') {
      items.push({
        id: `proj-${Date.now()}`,
        title: t('canvas.projectTitlePlaceholder', 'Tên dự án tiêu biểu...'),
        role: t('canvas.projectRolePlaceholder', 'Trưởng nhóm / Thành viên chính'),
        link: 'https://github.com',
        description: t('canvas.projectDescDefault', 'Phát triển kiến trúc hệ thống, tích hợp các module tự động hóa và tối ưu trải nghiệm người dùng.'),
      });
    } else if (sec.type === 'CERTIFICATION') {
      items.push({ id: `cert-${Date.now()}`, name: t('canvas.newCertName', 'Chứng chỉ / Giải thưởng đạt được'), year: '2024' });
    } else {
      items.push({ id: `custom-${Date.now()}`, name: t('canvas.newCustomItemTitle', 'Mục tùy chỉnh mới'), year: '2024' });
    }

    updateSection(sectionIdx, { content: { items } });
    showToast(t('canvas.itemAdded', 'Đã thêm một mục mới vào khối!'));
  };

  const handleRemoveItem = (sectionIdx: number, itemIdx: number) => {
    const sec = sections[sectionIdx];
    if (!sec) return;
    const items = [...((sec.content as any)?.items || [])];
    items.splice(itemIdx, 1);
    updateSection(sectionIdx, { content: { items } });
  };

  // FLOATING MINI-TOOLBAR DETECTION (Like MS Word on text selection)
  const updateSelectionToolbar = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.toString().trim()) {
      setFloatingToolbarPos(null);
      return;
    }

    // Check if selection is within the document sheet
    const sheet = document.getElementById('word-a4-sheet');
    if (!sheet || !sheet.contains(selection.anchorNode)) {
      setFloatingToolbarPos(null);
      return;
    }

    try {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFloatingToolbarPos({
          top: rect.top - 48,
          left: Math.max(16, rect.left + rect.width / 2 - 170),
        });
      }
    } catch {
      setFloatingToolbarPos(null);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', updateSelectionToolbar);
    window.addEventListener('scroll', updateSelectionToolbar, true);
    return () => {
      document.removeEventListener('selectionchange', updateSelectionToolbar);
      window.removeEventListener('scroll', updateSelectionToolbar, true);
    };
  }, [updateSelectionToolbar]);

  // Command Execution for Word Toolbar
  const executeWordCmd = (command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
    updateSelectionToolbar();
  };

  // Open Link Dialog
  const handleOpenLinkModal = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedSelectionRangeRef.current = sel.getRangeAt(0).cloneRange();
      setLinkText(sel.toString() || '');
    }
    setLinkUrl('https://');
    setIsLinkModalOpen(true);
  };

  // Apply Link
  const handleApplyLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkUrl) return;

    if (savedSelectionRangeRef.current) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(savedSelectionRangeRef.current);
      }
    }

    document.execCommand('createLink', false, linkUrl);
    setIsLinkModalOpen(false);
    showToast('Đã chèn liên kết Hyperlink!');
  };

  // GLOBAL KEYBOARD SHORTCUTS LISTENER FOR WORD CANVAS
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const ctrlKey = isMac ? e.metaKey : e.ctrlKey;

      // Escape -> Close any open modals
      if (e.key === 'Escape') {
        if (isShortcutModalOpen) {
          setIsShortcutModalOpen(false);
          return;
        }
        if (isLinkModalOpen) {
          setIsLinkModalOpen(false);
          return;
        }
      }

      // F1 or Ctrl+/ -> Open / Toggle Word Shortcuts Cheatsheet
      if (e.key === 'F1' || (ctrlKey && e.key === '/')) {
        e.preventDefault();
        setIsShortcutModalOpen((prev) => !prev);
        return;
      }

      // Ctrl+P -> Print / Export PDF via standard A4 engine
      if (ctrlKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        printCvDocument();
        return;
      }

      // Ctrl+S -> Quick Save feedback
      if (ctrlKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        showToast('Bản nháp Word đã được tự động lưu vào bộ nhớ!');
        return;
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isShortcutModalOpen, isLinkModalOpen]);

  // REAL-TIME WORD AND CHARACTER COUNT CALCULATION
  const { wordCount, charCount } = useMemo(() => {
    let fullText = `${personalInfo.fullName} ${targetPosition} ${personalInfo.summary} `;
    sections.forEach((sec) => {
      fullText += `${sec.title} `;
      const items = (sec.content as any)?.items || [];
      items.forEach((item: any) => {
        fullText += `${item.role || ''} ${item.company || ''} ${item.degree || ''} ${item.institution || ''} ${item.name || ''} ${item.title || ''} ${item.description || ''} `;
      });
    });
    // Strip HTML tags for clean text counting
    const cleanText = fullText.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
    const words = cleanText ? cleanText.split(/\s+/).length : 0;
    return { wordCount: words, charCount: cleanText.length };
  }, [personalInfo, targetPosition, sections]);

  // Helper to determine whether a section belongs to 'left' or 'right' column in two-column mode
  const getSectionColumn = useCallback((section: any): 'left' | 'right' => {
    if (section.column === 'left' || section.column === 'right') {
      return section.column;
    }
    if (section.content?.column === 'left' || section.content?.column === 'right') {
      return section.content.column;
    }
    // Default fallback: Skills, Certifications & Education go to sidebar (Left)
    // Experience & Projects go to main column (Right)
    return (section.type === 'SKILL' || section.type === 'CERTIFICATION' || section.type === 'EDUCATION')
      ? 'left'
      : 'right';
  }, []);

  // --- COLUMN TRANSFER & DRAG-AND-DROP REORDERING STATE ---
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverCol, setDragOverCol] = useState<'left' | 'right' | null>(null);
  const [dropIndicator, setDropIndicator] = useState<{ targetIdx: number; position: 'before' | 'after' } | null>(null);

  const canMoveUp = useCallback((idx: number, col: 'left' | 'right') => {
    if (docLayout !== 'two-column') return idx > 0;
    const colIndices = sections
      .map((s, i) => ({ s, i }))
      .filter(({ s }) => getSectionColumn(s) === col)
      .map(({ i }) => i);
    const pos = colIndices.indexOf(idx);
    return pos > 0;
  }, [docLayout, sections, getSectionColumn]);

  const canMoveDown = useCallback((idx: number, col: 'left' | 'right') => {
    if (docLayout !== 'two-column') return idx < sections.length - 1;
    const colIndices = sections
      .map((s, i) => ({ s, i }))
      .filter(({ s }) => getSectionColumn(s) === col)
      .map(({ i }) => i);
    const pos = colIndices.indexOf(idx);
    return pos !== -1 && pos < colIndices.length - 1;
  }, [docLayout, sections, getSectionColumn]);

  const handleMoveWithinColumn = useCallback((idx: number, col: 'left' | 'right', direction: 'up' | 'down') => {
    if (docLayout !== 'two-column') {
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx >= 0 && targetIdx < sections.length) {
        moveSection(idx, targetIdx);
      }
      return;
    }
    const colIndices = sections
      .map((s, i) => ({ s, i }))
      .filter(({ s }) => getSectionColumn(s) === col)
      .map(({ i }) => i);
    const pos = colIndices.indexOf(idx);
    if (pos === -1) return;
    const targetColPos = direction === 'up' ? pos - 1 : pos + 1;
    if (targetColPos < 0 || targetColPos >= colIndices.length) return;
    const targetIdx = colIndices[targetColPos];
    if (targetIdx !== undefined) {
      moveSection(idx, targetIdx);
    }
  }, [docLayout, sections, getSectionColumn, moveSection]);

  const handleMoveToColumn = useCallback((idx: number, targetCol: 'left' | 'right') => {
    moveSectionToColumn(idx, targetCol);
    notify.success(
      targetCol === 'left'
        ? t('canvas.movedToLeftSuccess', 'Đã chuyển sang Cột Trái')
        : t('canvas.movedToRightSuccess', 'Đã chuyển sang Cột Phải')
    );
  }, [moveSectionToColumn, t]);

  const handleDeleteSection = useCallback((secIdx: number, title: string) => {
    notify.confirm({
      title: t('sectionBlock.deleteConfirmTitle', 'Xóa khối nội dung này?'),
      description: t('sectionBlock.deleteConfirmDesc', {
        title,
        defaultValue: `Bạn có chắc muốn xóa khối "${title}"? Dữ liệu bên trong khối này sẽ bị loại bỏ.`
      }),
      confirmText: t('sectionBlock.deleteBtn', 'Xóa khối'),
      cancelText: t('common.cancel', 'Hủy'),
      isDestructive: true,
      onConfirm: () => {
        deleteSection(secIdx);
        notify.success(t('sectionBlock.deleteSuccess', { title, defaultValue: `Đã xóa khối "${title}"!` }));
      },
    });
  }, [deleteSection, t]);

  const handleDragStart = useCallback((e: React.DragEvent, idx: number) => {
    e.dataTransfer.setData('text/plain', String(idx));
    e.dataTransfer.effectAllowed = 'move';
    setDraggedIdx(idx);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedIdx(null);
    setDragOverCol(null);
    setDropIndicator(null);
  }, []);

  const handleDropSectionAt = useCallback((sourceIdx: number, targetIdx: number, targetCol: 'left' | 'right', position: 'before' | 'after') => {
    if (sourceIdx === targetIdx) return;
    
    let newIndex = targetIdx;
    if (position === 'after') {
      newIndex = sourceIdx < targetIdx ? targetIdx : targetIdx + 1;
    } else {
      newIndex = sourceIdx < targetIdx ? targetIdx - 1 : targetIdx;
    }
    newIndex = Math.max(0, Math.min(newIndex, sections.length - 1));
    
    reorderSectionInDocument(sourceIdx, newIndex, targetCol);
    notify.success(t('canvas.reorderSuccess', 'Đã cập nhật vị trí khối!'));
  }, [sections.length, reorderSectionInDocument, t]);

  const handleDropSectionInColumn = useCallback((sourceIdx: number, targetCol: 'left' | 'right') => {
    const currentCol = getSectionColumn(sections[sourceIdx]);
    if (currentCol !== targetCol) {
      moveSectionToColumn(sourceIdx, targetCol);
      notify.success(
        targetCol === 'left'
          ? t('canvas.movedToLeftSuccess', 'Đã chuyển sang Cột Trái')
          : t('canvas.movedToRightSuccess', 'Đã chuyển sang Cột Phải')
      );
    }
  }, [getSectionColumn, sections, moveSectionToColumn, t]);

  // Helper to render inline item actions (Reorder Up / Down, Remove)
  const renderItemActions = (sectionIdx: number, itemIdx: number, totalItems: number) => (
    <div className="absolute -right-1.5 -top-1 opacity-0 group-hover/item:opacity-100 flex items-center gap-0.5 bg-white/95 border border-zinc-200/90 shadow-2xs rounded px-1 py-0.5 no-print z-10 transition-opacity">
      <button
        type="button"
        onClick={() => reorderSectionItem(sectionIdx, itemIdx, itemIdx - 1)}
        disabled={itemIdx === 0}
        className="p-0.5 text-zinc-400 hover:text-zinc-800 disabled:opacity-20 disabled:cursor-not-allowed transition-colors cursor-pointer"
        title={t('canvas.moveItemUp', 'Di chuyển mục lên')}
      >
        <ArrowUp className="w-2.5 h-2.5" />
      </button>
      <button
        type="button"
        onClick={() => reorderSectionItem(sectionIdx, itemIdx, itemIdx + 1)}
        disabled={itemIdx >= totalItems - 1}
        className="p-0.5 text-zinc-400 hover:text-zinc-800 disabled:opacity-20 disabled:cursor-not-allowed transition-colors cursor-pointer"
        title={t('canvas.moveItemDown', 'Di chuyển mục xuống')}
      >
        <ArrowDown className="w-2.5 h-2.5" />
      </button>
      <button
        type="button"
        onClick={() => handleRemoveItem(sectionIdx, itemIdx)}
        className="p-0.5 text-rose-400 hover:text-rose-600 ml-0.5 transition-colors cursor-pointer"
        title={t('canvas.removeItemTitle', 'Xóa mục')}
      >
        <Trash2 className="w-2.5 h-2.5" />
      </button>
    </div>
  );

  // Render an individual section component (supports Microsoft Word Multi-Page partitioning)
  const renderSectionBlock = (
    section: any, 
    idx: number, 
    isSidebar: boolean = false, 
    showTitle: boolean = true, 
    visibleItemIndices?: number[]
  ) => {
    const allItems = (section.content as any)?.items || [];
    const itemsToRender: Array<{ item: any; origIdx: number }> = visibleItemIndices 
      ? visibleItemIndices.map((origIdx) => ({ item: allItems[origIdx], origIdx })).filter((x) => Boolean(x.item))
      : allItems.map((item: any, origIdx: number) => ({ item, origIdx }));

    const isLastChunk = !visibleItemIndices || (visibleItemIndices.length > 0 && visibleItemIndices.includes(allItems.length - 1)) || allItems.length === 0;

    const isBeingDragged = draggedIdx === idx;
    const isDropBefore = dropIndicator?.targetIdx === idx && dropIndicator.position === 'before';
    const isDropAfter = dropIndicator?.targetIdx === idx && dropIndicator.position === 'after';

    return (
      <div 
        key={idx} 
        onDragOver={(e) => {
          if (draggedIdx === null || draggedIdx === idx) return;
          e.preventDefault();
          e.stopPropagation();
          const rect = e.currentTarget.getBoundingClientRect();
          const isTop = (e.clientY - rect.top) < rect.height / 2;
          setDropIndicator({ targetIdx: idx, position: isTop ? 'before' : 'after' });
          setDragOverCol(isSidebar ? 'left' : 'right');
        }}
        onDragLeave={() => {
          if (dropIndicator?.targetIdx === idx) {
            setDropIndicator(null);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (draggedIdx === null || draggedIdx === idx) return;
          const pos = dropIndicator?.position || 'after';
          handleDropSectionAt(draggedIdx, idx, isSidebar ? 'left' : 'right', pos);
          setDraggedIdx(null);
          setDropIndicator(null);
          setDragOverCol(null);
        }}
        tabIndex={0}
        role="region"
        aria-label={section.title}
        onKeyDown={(e) => {
          if (e.altKey && e.key === 'ArrowRight' && docLayout === 'two-column') {
            e.preventDefault();
            e.stopPropagation();
            handleMoveToColumn(idx, 'right');
          } else if (e.altKey && e.key === 'ArrowLeft' && docLayout === 'two-column') {
            e.preventDefault();
            e.stopPropagation();
            handleMoveToColumn(idx, 'left');
          } else if (e.altKey && e.key === 'ArrowUp') {
            e.preventDefault();
            e.stopPropagation();
            if (canMoveUp(idx, isSidebar ? 'left' : 'right')) {
              handleMoveWithinColumn(idx, isSidebar ? 'left' : 'right', 'up');
            }
          } else if (e.altKey && e.key === 'ArrowDown') {
            e.preventDefault();
            e.stopPropagation();
            if (canMoveDown(idx, isSidebar ? 'left' : 'right')) {
              handleMoveWithinColumn(idx, isSidebar ? 'left' : 'right', 'down');
            }
          } else if (e.altKey && e.key.toLowerCase() === 'd') {
            e.preventDefault();
            e.stopPropagation();
            duplicateSection(idx);
          }
        }}
        className={`group/section relative transition-all duration-200 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${sectionPaddingClass} hover:bg-slate-50/80 border border-transparent hover:border-slate-200/90 ${
          isBeingDragged ? 'opacity-40 border-dashed border-blue-400 bg-blue-50/20' : ''
        }`}
      >
        {/* Drop Insertion Indicators */}
        {isDropBefore && (
          <div className="absolute -top-1 left-0 right-0 h-1 bg-blue-600 rounded-full z-30 shadow-xs pointer-events-none" />
        )}
        {isDropAfter && (
          <div className="absolute -bottom-1 left-0 right-0 h-1 bg-blue-600 rounded-full z-30 shadow-xs pointer-events-none" />
        )}

        {/* Section Floating Action Toolbar (Word-style quick action bar on hover, no-print) */}
        {showTitle && (
          <div className="absolute -top-7 right-1 opacity-0 group-hover/section:opacity-100 focus-within:opacity-100 transition-all z-30 flex items-center gap-0.5 bg-white/95 backdrop-blur-xs border border-slate-200/90 shadow-sm rounded-lg p-0.5 no-print select-none before:absolute before:-bottom-2.5 before:left-0 before:right-0 before:h-2.5 before:content-['']">
            {/* 1. Drag Handle */}
            <div
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragEnd={handleDragEnd}
              className="p-1 cursor-grab active:cursor-grabbing text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
              title={t('canvas.dragToReorder', 'Kéo thả để chuyển cột hoặc đổi vị trí')}
            >
              <GripVertical className="w-3.5 h-3.5" />
            </div>

            {/* 2. Column Switch Button (Only in 2-column mode) */}
            {docLayout === 'two-column' && (
              isSidebar ? (
                <button
                  type="button"
                  onClick={() => handleMoveToColumn(idx, 'right')}
                  className="flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 rounded transition-colors"
                  title={t('canvas.moveToRight', 'Chuyển sang Cột Phải')}
                >
                  <span className="hidden sm:inline">{t('canvas.moveToRightShort', 'Sang Phải')}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleMoveToColumn(idx, 'left')}
                  className="flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 rounded transition-colors"
                  title={t('canvas.moveToLeft', 'Chuyển sang Cột Trái')}
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span className="hidden sm:inline">{t('canvas.moveToLeftShort', 'Sang Trái')}</span>
                </button>
              )
            )}

            {/* 3. Move Up / Down within column */}
            <button
              type="button"
              onClick={() => handleMoveWithinColumn(idx, isSidebar ? 'left' : 'right', 'up')}
              disabled={!canMoveUp(idx, isSidebar ? 'left' : 'right')}
              className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
              title={t('canvas.moveUp', 'Di chuyển lên')}
            >
              <ArrowUp className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => handleMoveWithinColumn(idx, isSidebar ? 'left' : 'right', 'down')}
              disabled={!canMoveDown(idx, isSidebar ? 'left' : 'right')}
              className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
              title={t('canvas.moveDown', 'Di chuyển xuống')}
            >
              <ArrowDown className="w-3 h-3" />
            </button>

            {/* 4. Duplicate Section */}
            <button
              type="button"
              onClick={() => duplicateSection(idx)}
              className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded transition-colors"
              title={t('canvas.duplicateSection', 'Nhân bản khối này')}
            >
              <Copy className="w-3 h-3" />
            </button>

            {/* 5. Delete Section */}
            <button
              type="button"
              onClick={() => handleDeleteSection(idx, section.title)}
              className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-colors"
              title={t('canvas.deleteSection', 'Xóa khối này')}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}
        {/* Section Heading (Word-like Customizable Heading) */}
        {showTitle && (
          <div 
            className={`flex items-center gap-2 pb-1 ${headerTitleMbClass} transition-colors`}
            style={headerBorderCustomStyle}
          >
            <div className="shrink-0" style={{ color: headerBorderColor || '#111111' }}>
              {section.type === 'EXPERIENCE' && <Briefcase className="w-4 h-4" />}
              {section.type === 'EDUCATION' && <GraduationCap className="w-4 h-4" />}
              {section.type === 'SKILL' && <Wrench className="w-4 h-4" />}
              {section.type === 'PROJECT' && <FolderGit2 className="w-4 h-4" />}
              {section.type === 'CERTIFICATION' && <Award className="w-4 h-4" />}
              {section.type === 'CUSTOM' && <BookOpen className="w-4 h-4" />}
            </div>

            <WordEditableField
              value={section.title}
              onChange={(val) => updateSection(idx, { title: val })}
              className="font-bold text-xs sm:text-sm tracking-wider uppercase flex-1 min-w-0"
              style={{ color: headerBorderColor || '#111111' }}
            />
          </div>
        )}

        {/* 1. EXPERIENCE BLOCK */}
        {section.type === 'EXPERIENCE' && (
          <div className={itemGapClass}>
            {itemsToRender.map(({ item, origIdx }) => (
              <div key={item.id || origIdx} className="group/item relative space-y-1">
                {renderItemActions(idx, origIdx, (section.content?.items?.length || itemsToRender.length))}

                {/* Role and Duration (Responsive Flexbox, adapts to sidebar width) */}
                <div className={`flex ${isSidebar ? 'flex-col gap-0.5' : 'flex-col sm:flex-row sm:justify-between sm:items-baseline gap-2'} font-semibold text-[#111111]`}>
                  <WordEditableField
                    value={item.role}
                    onChange={(val) => handleItemChange(idx, origIdx, 'role', val)}
                    placeholder={t('canvas.rolePlaceholder', 'Chức danh đảm nhiệm...')}
                    className="font-bold text-xs sm:text-sm text-[#111111] flex-1 min-w-0"
                  />
                  <WordEditableField
                    value={item.duration}
                    onChange={(val) => handleItemChange(idx, origIdx, 'duration', val)}
                    placeholder={t('canvas.durationPlaceholder', 'Thời gian (2022 - Hiện tại)...')}
                    align={isSidebar ? 'left' : 'right'}
                    className={`text-xs text-[#787774] font-normal ${isSidebar ? 'w-full text-left' : 'sm:text-right shrink-0 max-w-[35%]'}`}
                  />
                </div>

                {/* Company Name */}
                <div>
                  <WordEditableField
                    value={item.company}
                    onChange={(val) => handleItemChange(idx, origIdx, 'company', val)}
                    placeholder={t('canvas.companyPlaceholder', 'Tên công ty / Doanh nghiệp...')}
                    className="text-xs font-semibold text-slate-700 w-full"
                  />
                </div>

                {/* WYSIWYG Rich Editable Description */}
                <WordRichEditor
                  value={item.description || ''}
                  onChange={(val) => handleItemChange(idx, origIdx, 'description', val)}
                  placeholder={t('canvas.descPlaceholder', '• Mô tả trách nhiệm chính, giải pháp ứng dụng và thành tựu số liệu định lượng...')}
                  className="text-xs text-[#333333]"
                  onOpenLinkDialog={handleOpenLinkModal}
                />
              </div>
            ))}
            {isLastChunk && (
              <div className="h-0 relative no-print overflow-visible">
                <div className="absolute top-1 left-0 z-20 opacity-0 group-hover/section:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => handleAddItem(idx)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-800 bg-white/95 border border-blue-200/80 rounded-full px-2.5 py-0.5 shadow-2xs hover:bg-blue-50 transition-all cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t('canvas.addExperienceItem', 'Thêm kinh nghiệm làm việc')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. SKILLS BLOCK */}
        {section.type === 'SKILL' && (
          <div className="space-y-1">
            <ul className="list-none p-0 m-0 space-y-1.5 text-xs sm:text-sm leading-relaxed text-[#333333]">
              {itemsToRender.map(({ item, origIdx }) => {
                const categoryVal = item.category !== undefined ? item.category : (item.name || '');
                const cleanDesc = (item.description || '').replace(/^[•\s\-\*]+\s*/, '');

                return (
                  <li 
                    key={`${item.id || origIdx}-${i18n.language}`} 
                    className="group/item relative flex items-start gap-1.5 pl-4 -indent-4"
                  >
                    <span className="font-bold text-[#111111] select-none shrink-0">•</span>

                    <div className="flex-1 indent-0">
                      <span
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => {
                          const val = e.currentTarget.innerText.trim();
                          handleItemChange(idx, origIdx, 'category', val);
                          handleItemChange(idx, origIdx, 'name', val);
                        }}
                        data-placeholder={t('canvas.skillGroupPlaceholder', 'Nhóm kỹ năng')}
                        className="font-bold text-[#111111] outline-none focus:bg-blue-50/60 rounded px-0.5"
                      >
                        {categoryVal}
                      </span>
                      <span className="font-bold text-[#111111] mr-1.5">:</span>

                      <span
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => {
                          const val = e.currentTarget.innerText.trim();
                          handleItemChange(idx, origIdx, 'description', val);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            e.currentTarget.blur();
                            handleAddItem(idx);
                          }
                        }}
                        data-placeholder={t('canvas.skillDescPlaceholder', 'Liệt kê các kỹ năng, công nghệ...')}
                        className="text-[#333333] outline-none focus:bg-blue-50/60 rounded px-0.5"
                      >
                        {cleanDesc}
                      </span>
                    </div>

                    {renderItemActions(idx, origIdx, (section.content?.items?.length || itemsToRender.length))}
                  </li>
                );
              })}
            </ul>

            {isLastChunk && (
              <div className="h-0 relative no-print overflow-visible">
                <div className="absolute top-1 left-0 z-20 opacity-0 group-hover/section:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => handleAddItem(idx)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-800 bg-white/95 border border-blue-200/80 rounded-full px-2.5 py-0.5 shadow-2xs hover:bg-blue-50 transition-all cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t('canvas.addSkillItem', 'Thêm nhóm kỹ năng')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. EDUCATION BLOCK */}
        {section.type === 'EDUCATION' && (
          <div className={itemGapClass}>
            {itemsToRender.map(({ item, origIdx }) => (
              <div key={item.id || origIdx} className="group/item relative space-y-1">
                {renderItemActions(idx, origIdx, (section.content?.items?.length || itemsToRender.length))}
                <div className={`flex ${isSidebar ? 'flex-col gap-0.5' : 'flex-col sm:flex-row sm:justify-between sm:items-baseline gap-2'} font-semibold text-[#111111]`}>
                  <WordEditableField
                    value={item.degree}
                    onChange={(val) => handleItemChange(idx, origIdx, 'degree', val)}
                    placeholder={t('canvas.degreePlaceholder', 'Bằng cấp / Ngành học...')}
                    className="font-bold text-xs sm:text-sm flex-1 min-w-0"
                  />
                  <WordEditableField
                    value={item.year}
                    onChange={(val) => handleItemChange(idx, origIdx, 'year', val)}
                    placeholder={t('canvas.yearPlaceholder', 'Niên khóa...')}
                    align={isSidebar ? 'left' : 'right'}
                    className={`text-xs text-[#787774] ${isSidebar ? 'w-full text-left font-normal' : 'sm:text-right shrink-0 max-w-[35%] font-normal'}`}
                  />
                </div>
                <div className={`flex ${isSidebar ? 'flex-col gap-0.5' : 'flex-col sm:flex-row sm:justify-between sm:items-baseline gap-2'} text-xs text-slate-600`}>
                  <WordEditableField
                    value={item.institution}
                    onChange={(val) => handleItemChange(idx, origIdx, 'institution', val)}
                    placeholder={t('canvas.institutionPlaceholder', 'Tên trường / Học viện...')}
                    className="flex-1 min-w-0 font-medium"
                  />
                  <WordEditableField
                    value={item.score || ''}
                    onChange={(val) => handleItemChange(idx, origIdx, 'score', val)}
                    placeholder={t('canvas.scorePlaceholder', 'Xếp loại / GPA...')}
                    align={isSidebar ? 'left' : 'right'}
                    className={`${isSidebar ? 'w-full text-left' : 'sm:text-right shrink-0 max-w-[45%]'} italic`}
                  />
                </div>
              </div>
            ))}
            {isLastChunk && (
              <div className="h-0 relative no-print overflow-visible">
                <div className="absolute top-1 left-0 z-20 opacity-0 group-hover/section:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => handleAddItem(idx)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-800 bg-white/95 border border-blue-200/80 rounded-full px-2.5 py-0.5 shadow-2xs hover:bg-blue-50 transition-all cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t('canvas.addEducationItem', 'Thêm học vấn')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. PROJECTS BLOCK */}
        {section.type === 'PROJECT' && (
          <div className={itemGapClass}>
            {itemsToRender.map(({ item, origIdx }) => (
              <div key={item.id || origIdx} className="group/item relative space-y-1">
                {renderItemActions(idx, origIdx, (section.content?.items?.length || itemsToRender.length))}
                <div className={`flex ${isSidebar ? 'flex-col gap-0.5' : 'flex-col sm:flex-row sm:justify-between sm:items-baseline gap-2'} font-semibold text-[#111111]`}>
                  <div className="flex-1 min-w-0">
                    <WordEditableField
                      value={item.title}
                      onChange={(val) => handleItemChange(idx, origIdx, 'title', val)}
                      placeholder={t('canvas.projectTitlePlaceholder', 'Tên dự án...')}
                      className="font-bold text-xs sm:text-sm w-full"
                    />
                  </div>
                  <WordEditableField
                    value={item.role}
                    onChange={(val) => handleItemChange(idx, origIdx, 'role', val)}
                    placeholder={t('canvas.projectRolePlaceholder', 'Vai trò chính...')}
                    align={isSidebar ? 'left' : 'right'}
                    className={`text-xs text-[#787774] ${isSidebar ? 'w-full text-left font-normal' : 'sm:text-right shrink-0 max-w-[35%] font-normal'}`}
                  />
                </div>
                {/* Project Rich Description */}
                <WordRichEditor
                  value={item.description || ''}
                  onChange={(val) => handleItemChange(idx, origIdx, 'description', val)}
                  placeholder={t('canvas.projectDescPlaceholder', 'Mô tả bài toán, giải pháp kỹ thuật, công nghệ áp dụng và kết quả đạt được...')}
                  className="text-xs text-slate-600"
                  onOpenLinkDialog={handleOpenLinkModal}
                />
              </div>
            ))}
            {isLastChunk && (
              <div className="h-0 relative no-print overflow-visible">
                <div className="absolute top-1 left-0 z-20 opacity-0 group-hover/section:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => handleAddItem(idx)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-800 bg-white/95 border border-blue-200/80 rounded-full px-2.5 py-0.5 shadow-2xs hover:bg-blue-50 transition-all cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t('canvas.addProjectItem', 'Thêm dự án')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. CERTIFICATION & CUSTOM */}
        {(section.type === 'CERTIFICATION' || section.type === 'CUSTOM') && (
          <div className={itemGapClass}>
            {itemsToRender.map(({ item, origIdx }) => (
              <div key={item.id || origIdx} className={`group/item relative flex ${isSidebar ? 'flex-col items-start gap-0.5' : 'items-center justify-between gap-2'} text-xs`}>
                <div className="flex items-center gap-1.5 w-full">
                  <span className="text-slate-400 font-bold shrink-0">•</span>
                  <WordEditableField
                    value={item.name || item.title || ''}
                    onChange={(val) => handleItemChange(idx, origIdx, item.name !== undefined ? 'name' : 'title', val)}
                    placeholder={
                      section.type === 'CUSTOM'
                        ? t('canvas.customItemPlaceholder', 'Tiêu đề hoặc nội dung mục tùy chỉnh...')
                        : t('canvas.certNamePlaceholder', 'Nội dung chứng chỉ / giải thưởng đạt được...')
                    }
                    className="flex-1 min-w-0 font-medium text-slate-800"
                  />
                  {renderItemActions(idx, origIdx, (section.content?.items?.length || itemsToRender.length))}
                </div>
                {item.year !== undefined && (
                  <WordEditableField
                    value={item.year}
                    onChange={(val) => handleItemChange(idx, origIdx, 'year', val)}
                    placeholder={t('canvas.yearPlaceholder', 'Năm...')}
                    align={isSidebar ? 'left' : 'right'}
                    className={`text-slate-500 ${isSidebar ? 'pl-3 text-[11px] w-full text-left' : 'shrink-0 text-right max-w-[30%]'}`}
                  />
                )}
              </div>
            ))}
            {isLastChunk && (
              <div className="h-0 relative no-print overflow-visible">
                <div className="absolute top-1 left-0 z-20 opacity-0 group-hover/section:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => handleAddItem(idx)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-800 bg-white/95 border border-blue-200/80 rounded-full px-2.5 py-0.5 shadow-2xs hover:bg-blue-50 transition-all cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t('canvas.addCustomItem', 'Thêm mục mới')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="word-canvas-wrapper w-full flex flex-col items-center py-6 px-2 sm:px-4 bg-[#EDECE8] border border-[#CBD5E1] rounded-b-xl relative select-text print:p-0 print:m-0 print:bg-white print:border-none print:min-h-0 print:overflow-visible">
      {/* FLOATING MINI-TOOLBAR (Appears right above selected text like Word) */}
      {floatingToolbarPos && (
        <div
          style={{ top: `${floatingToolbarPos.top}px`, left: `${floatingToolbarPos.left}px` }}
          className="fixed z-50 bg-white/95 backdrop-blur-sm border border-slate-300 rounded-xl shadow-2xl p-1 flex items-center gap-1 text-xs text-slate-700 animate-in fade-in zoom-in-95 no-print"
          onMouseDown={(e) => e.preventDefault()} // Prevents losing text selection
        >
          {/* Bold */}
          <button
            onClick={() => executeWordCmd('bold')}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-800 font-bold"
            title={t('canvas.shortcutBold', 'In đậm (Ctrl+B)')}
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          {/* Italic */}
          <button
            onClick={() => executeWordCmd('italic')}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-800"
            title={t('canvas.shortcutItalic', 'In nghiêng (Ctrl+I)')}
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          {/* Underline */}
          <button
            onClick={() => executeWordCmd('underline')}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-800"
            title={t('canvas.shortcutUnderline', 'Gạch chân (Ctrl+U)')}
          >
            <Underline className="w-3.5 h-3.5" />
          </button>
          {/* Strike */}
          <button
            onClick={() => executeWordCmd('strikeThrough')}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-800"
            title={t('canvas.shortcutStrike', 'Gạch ngang (Ctrl+Shift+X)')}
          >
            <Strikethrough className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-4 bg-slate-200 mx-0.5" />

          {/* Highlight Yellow */}
          <button
            onClick={() => executeWordCmd('hiliteColor', '#fef08a')}
            className="p-1.5 hover:bg-yellow-50 text-amber-600 rounded flex items-center gap-0.5"
            title={t('canvas.highlightYellow', 'Đánh dấu màu vàng (Highlight)')}
          >
            <Highlighter className="w-3.5 h-3.5" />
          </button>
          {/* Text Color: Navy */}
          <button
            onClick={() => executeWordCmd('foreColor', '#1e3a8a')}
            className="w-5 h-5 rounded flex items-center justify-center font-bold text-[11px] text-blue-900 hover:bg-blue-50"
            title={t('canvas.colorNavy', 'Màu chữ xanh Navy')}
          >
            A
          </button>
          {/* Text Color: Standard Black */}
          <button
            onClick={() => executeWordCmd('foreColor', '#111111')}
            className="w-5 h-5 rounded flex items-center justify-center font-bold text-[11px] text-[#111111] hover:bg-slate-100"
            title={t('canvas.colorBlack', 'Màu chữ đen chuẩn')}
          >
            A
          </button>

          <div className="w-px h-4 bg-slate-200 mx-0.5" />

          {/* Bullet List */}
          <button
            onClick={() => executeWordCmd('insertUnorderedList')}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-800"
            title={t('canvas.shortcutBullet', 'Danh sách dấu đầu dòng (Ctrl+Shift+L)')}
          >
            <List className="w-3.5 h-3.5" />
          </button>
          {/* Numbered List */}
          <button
            onClick={() => executeWordCmd('insertOrderedList')}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-800"
            title={t('canvas.shortcutNumber', 'Danh sách đánh số (Ctrl+Shift+7)')}
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-4 bg-slate-200 mx-0.5" />

          {/* Alignment */}
          <button
            onClick={() => executeWordCmd('justifyLeft')}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-800"
            title={t('editor.alignLeft', 'Căn trái (Ctrl+L)')}
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => executeWordCmd('justifyCenter')}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-800"
            title={t('editor.alignCenter', 'Căn giữa (Ctrl+E)')}
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => executeWordCmd('justifyRight')}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-800"
            title={t('canvas.alignRight', 'Căn phải (Ctrl+R)')}
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => executeWordCmd('justifyFull')}
            className="p-1.5 hover:bg-slate-100 rounded text-slate-800"
            title={t('editor.alignJustify', 'Căn đều hai bên (Ctrl+J)')}
          >
            <AlignJustify className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-4 bg-slate-200 mx-0.5" />

          {/* Insert Link */}
          <button
            onClick={handleOpenLinkModal}
            className="p-1.5 hover:bg-blue-50 text-blue-600 rounded"
            title={t('canvas.insertHyperlink', 'Chèn liên kết (Ctrl+K)')}
          >
            <Link2 className="w-3.5 h-3.5" />
          </button>

          {/* Clear Format */}
          <button
            onClick={() => executeWordCmd('removeFormat')}
            className="p-1.5 hover:bg-slate-100 text-slate-500 rounded"
            title={t('canvas.clearFormat', 'Xóa định dạng (Ctrl+Space)')}
          >
            <RemoveFormatting className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* QUICK FLOATING CUSTOMIZATION TOOLBAR BUTTONS */}
      <div className="w-full max-w-[794px] flex items-center justify-between pb-2 text-xs no-print select-none">
        <div className="flex items-center gap-2">
          {/* Style Customization Dropdown Button */}
          <div className="relative">
            <button
              onClick={() => setIsCustomStyleOpen(!isCustomStyleOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 shadow-sm transition-colors font-medium text-xs"
            >
              <Palette className="w-3.5 h-3.5 text-blue-600" />
              <span>{t('canvas.btnWordCustom', 'Tùy biến Kiểu dáng Word')}</span>
            </button>

            {isCustomStyleOpen && (
              <div className="absolute left-0 mt-2 w-72 bg-white border border-slate-300 rounded-xl shadow-xl p-3 z-40 space-y-3">
                <div className="flex items-center justify-between border-b pb-1.5">
                  <span className="font-semibold text-xs text-slate-800">{t('canvas.borderStyleTitle', 'Kiểu đường viền Section')}</span>
                  <button 
                    onClick={() => setIsCustomStyleOpen(false)}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Border Style Options */}
                <div className="space-y-1">
                  <div className="text-[11px] text-slate-500 font-medium">{t('canvas.borderLineTitle', 'Đường kẻ tiêu đề:')}</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(Object.keys(BORDER_STYLE_CONFIG) as WordBorderStyle[]).map((st) => (
                      <button
                        key={st}
                        onClick={() => setHeaderBorderStyle(st)}
                        className={`px-2 py-1 text-left rounded text-xs border transition-colors ${
                          (headerBorderStyle || 'solid') === st 
                            ? 'border-blue-600 bg-blue-50 font-semibold text-blue-900' 
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {BORDER_STYLE_CONFIG[st].label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Border Colors */}
                <div className="space-y-1.5">
                  <div className="text-[11px] text-slate-500 font-medium">{t('canvas.themeColorTitle', 'Màu sắc chủ đạo:')}</div>
                  <div className="flex items-center gap-2">
                    {BORDER_COLORS.map((col) => (
                      <button
                        key={col.value}
                        onClick={() => setHeaderBorderColor(col.value)}
                        className={`w-6 h-6 rounded-full border-2 transition-transform ${col.bgClass} ${
                          (headerBorderColor || '#111111') === col.value 
                            ? 'scale-110 border-blue-500 ring-2 ring-blue-300' 
                            : 'border-white hover:scale-105'
                        }`}
                        title={col.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Line Spacing */}
                <div className="space-y-1 pt-1 border-t">
                  <div className="text-[11px] text-slate-500 font-medium">{t('canvas.lineSpacingTitle', 'Giãn dòng đoạn văn:')}</div>
                  <div className="flex items-center gap-1">
                    {['1.3', '1.5', '1.6', '1.8'].map((lh) => (
                      <button
                        key={lh}
                        onClick={() => setDocLineHeight(lh)}
                        className={`flex-1 py-1 text-center rounded text-xs border transition-colors ${
                          (docLineHeight || '1.6') === lh 
                            ? 'border-blue-600 bg-blue-50 font-semibold text-blue-900' 
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {lh}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section Spacing */}
                <div className="space-y-1 pt-1 border-t">
                  <div className="text-[11px] text-slate-500 font-medium">{t('canvas.sectionSpacingTitle', 'Khoảng cách giữa các khối:')}</div>
                  <div className="flex items-center gap-1">
                    {[
                      { key: 'compact', label: t('canvas.spacingCompact', 'Gọn (10px)') },
                      { key: 'normal', label: t('canvas.spacingNormal', 'Chuẩn (16px)') },
                      { key: 'relaxed', label: t('canvas.spacingRelaxed', 'Rộng (24px)') },
                    ].map((sp) => (
                      <button
                        key={sp.key}
                        onClick={() => setSectionSpacing(sp.key as any)}
                        className={`flex-1 py-1 text-center rounded text-xs border transition-colors ${
                          (sectionSpacing || 'normal') === sp.key 
                            ? 'border-blue-600 bg-blue-50 font-semibold text-blue-900' 
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {sp.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Word Keyboard Shortcuts Modal Button */}
          <button
            onClick={() => setIsShortcutModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 shadow-sm transition-colors font-medium text-xs"
            title={t('canvas.shortcutsTooltip', 'Xem danh sách phím tắt chuẩn Word (F1 hoặc Ctrl+/)')}
          >
            <Keyboard className="w-3.5 h-3.5 text-slate-600" />
            <span>{t('canvas.btnWordShortcuts', 'Phím tắt Word')}</span>
            <span className="text-[10px] text-slate-400 bg-slate-100 px-1 py-0.5 rounded font-mono">F1</span>
          </button>
        </div>

        {/* Page indicator info & dynamic pagination badge */}
        <div className="flex items-center gap-2">
          <div className="text-slate-500 text-xs hidden md:flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" />
            <span>{t('canvas.pageSizeA4', 'Khổ A4 (210 × 297 mm)')}</span>
          </div>

          <div
            className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              isSinglePage
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-300'
            }`}
            title={
              isSinglePage
                ? t('canvas.singlePageTooltip', 'CV gói gọn trong 1 trang A4 chuẩn ATS tối ưu nhất')
                : t('canvas.multiPageTooltip', { count: totalPages, defaultValue: `CV đang dài ${totalPages} trang A4. Đáy trang đã được căn chuẩn lề dưới.` })
            }
          >
            <span className={`w-2 h-2 rounded-full ${isSinglePage ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
            <span>
              {isSinglePage ? t('canvas.pageA4Single', 'Trang 1 / 1 (Chuẩn 1 trang ATS)') : t('canvas.pageA4Multi', { count: totalPages, defaultValue: `Đang ngắt thành ${totalPages} trang A4` })}
            </span>
            <span className="text-[10px] opacity-75 font-mono border-l border-current pl-1.5">
              {t('canvas.fillRate', 'Lấp đầy')}: {pages[0]?.fillRatePercent ?? 95}%
            </span>
          </div>
        </div>
      </div>

      {/* A4 Sheets Container (Discrete Multi-page Layout like Microsoft Word) */}
      <div 
        id="word-a4-container"
        className="flex flex-col items-center transition-transform"
        style={{
          transform: `scale(${zoomLevel / 100})`,
          transformOrigin: 'top center',
        }}
      >
        {pages.map((page, pageIdx) => {
          const isFirstPage = pageIdx === 0;

          return (
            <div 
              key={`word-page-${page.pageNumber}`}
              id={isFirstPage ? 'word-a4-sheet' : undefined}
              className={`word-page-sheet doc-size-${docFontSize || '11pt'} bg-white text-[#111111] shadow-[0_4px_24px_rgba(0,0,0,0.08),0_1px_4px_rgba(0,0,0,0.04)] rounded-xs transition-all relative ${fontClass} ${alignClass} mb-8 last:mb-0 print:mb-0 print:shadow-none print:border-none print:m-0 flex flex-col overflow-hidden`}
              style={{
                width: '794px', // Standard 210mm at 96 DPI
                minHeight: `${A4_PAGE_HEIGHT_PX}px`,
                height: `${A4_PAGE_HEIGHT_PX}px`,
                maxHeight: `${A4_PAGE_HEIGHT_PX}px`,
                paddingTop: `${docMarginTop ?? 84}px`,
                paddingBottom: `${docMarginBottom ?? 84}px`,
                paddingLeft: `${sideMarginPx}px`,
                paddingRight: `${sideMarginPx}px`,
                boxSizing: 'border-box',
                ...sizeStyle,
              }}
            >
              {/* 4 L-Shaped Corner Crop Marks (Word Margins) */}
              <WordCropMarks 
                marginType={docMargins || 'normal'} 
                marginTop={docMarginTop ?? 84}
                marginBottom={docMarginBottom ?? 84}
                sideMargin={sideMarginPx}
              />

              {/* Main Content Area */}
              <div className="relative z-10 flex-1 flex flex-col">
                {/* HEADER: PERSONAL INFO (Only on Page 1) */}
                {page.hasHeader && (
                  <div className="cv-personal-header pb-2 mb-3 shrink-0">
                    {/* Top Section: Avatar (Left) + Candidate Information (Right) */}
                    <div className="flex items-start gap-5 sm:gap-6">
                      {/* 1. Avatar Photo Box */}
                      <div className="relative group/avatar shrink-0 select-none">
                        <input
                          type="file"
                          ref={avatarInputRef}
                          accept="image/*"
                          onChange={handleAvatarFileChange}
                          className="hidden"
                        />
                        
                        {personalInfo.avatarUrl ? (
                          <div className="relative w-[114px] h-[142px] sm:w-[124px] sm:h-[152px] bg-white rounded-xs border border-slate-300 shadow-[0_3px_10px_rgba(0,0,0,0.12)] overflow-hidden">
                            <img
                              src={personalInfo.avatarUrl}
                              alt={personalInfo.fullName || t('canvas.avatarAlt', 'Ảnh đại diện CV')}
                              className="w-full h-full object-cover"
                            />
                            {/* Hover Overlay Controls (Hidden in Print) */}
                            <div className="absolute inset-0 bg-black/55 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 no-print p-2">
                              <button
                                type="button"
                                onClick={() => avatarInputRef.current?.click()}
                                className="w-full py-1 bg-white text-slate-900 hover:bg-blue-50 text-[11px] font-semibold rounded shadow-xs flex items-center justify-center gap-1.5 transition-colors"
                                title={t('canvas.changeAvatarTooltip', 'Chọn ảnh khác từ máy tính')}
                              >
                                <Camera className="w-3 h-3 text-blue-600" />
                                <span>{t('cvHeader.changePhoto', 'Đổi ảnh')}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  updatePersonalInfo({ avatarUrl: '' });
                                  notify.info(t('canvas.avatarRemoved', 'Đã gỡ ảnh đại diện khỏi CV'));
                                }}
                                className="w-full py-0.5 bg-rose-600 text-white hover:bg-rose-700 text-[10px] font-medium rounded shadow-xs flex items-center justify-center gap-1 transition-colors"
                                title={t('canvas.removeAvatarTooltip', 'Xóa ảnh chân dung')}
                              >
                                <Trash2 className="w-2.5 h-2.5" />
                                <span>{t('cvHeader.removePhoto', 'Xóa ảnh')}</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Placeholder box when no photo is uploaded yet */
                          <div
                            onClick={() => avatarInputRef.current?.click()}
                            className="w-[114px] h-[142px] sm:w-[124px] sm:h-[152px] border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50/80 hover:bg-blue-50/30 rounded-xs flex flex-col items-center justify-center p-2 text-center cursor-pointer transition-all no-print group/placeholder"
                            title={t('canvas.uploadAvatarTooltip', 'Nhấp để tải lên ảnh thẻ / chân dung chuẩn')}
                          >
                            <div className="w-9 h-9 rounded-full bg-slate-200 group-hover/placeholder:bg-blue-100 flex items-center justify-center text-slate-500 group-hover/placeholder:text-blue-600 mb-1.5 transition-colors">
                              <Camera className="w-4 h-4" />
                            </div>
                            <span className="text-[11px] font-bold text-slate-700 group-hover/placeholder:text-blue-600 leading-tight">
                              + {t('canvas.addPhoto', 'Thêm hình ảnh')}
                            </span>
                            <span className="text-[9px] text-slate-400 mt-1">{t('canvas.photoStandard', 'Ảnh thẻ 3x4 / chân dung')}</span>
                          </div>
                        )}
                      </div>

                      {/* 2. Candidate Information Column */}
                      <div className="flex-1 min-w-0 flex flex-col justify-start">
                        {/* Full Name (Uppercase Bold) */}
                        <div>
                          <WordEditableField
                            value={personalInfo.fullName}
                            onChange={(val) => updatePersonalInfo({ fullName: val })}
                            placeholder={t('canvas.fullNamePlaceholder', 'HỌ VÀ TÊN CỦA BẠN')}
                            className="w-full text-2xl sm:text-[28px] font-extrabold tracking-tight uppercase leading-tight"
                            style={{ color: headerBorderColor || '#111111' }}
                          />
                        </div>

                        {/* Target Position / Profession Title (Uppercase Bold) */}
                        <div className="mt-0.5">
                          <WordEditableField
                            value={targetPosition}
                            onChange={(val) => updateTargetPosition(val)}
                            placeholder={t('canvas.targetPositionPlaceholder', 'CHỨC DANH / VỊ TRÍ ỨNG TUYỂN')}
                            className="w-full text-sm sm:text-base font-bold uppercase tracking-wide text-[#222222] leading-snug"
                          />
                        </div>

                        {/* Stacked Contact Details (Format matching reference image) */}
                        <div className="mt-2 space-y-0.5 text-xs sm:text-[13px] text-[#333333] font-normal leading-snug">
                          {/* Portfolio / Website */}
                          <div className={`flex items-center gap-1 min-w-0 ${!personalInfo.website ? 'print:hidden' : ''}`}>
                            <span className="text-[#333333] font-normal shrink-0">portfolio:</span>
                            <WordEditableField
                              value={personalInfo.website || ''}
                              onChange={(val) => updatePersonalInfo({ website: val })}
                              placeholder="https://devduong.vercel.app"
                              className="w-full text-[#222222]"
                            />
                          </div>

                          {/* Phone */}
                          <div className={`flex items-center gap-1 min-w-0 ${!personalInfo.phone ? 'print:hidden' : ''}`}>
                            <WordEditableField
                              value={personalInfo.phone}
                              onChange={(val) => updatePersonalInfo({ phone: val })}
                              placeholder="0356309561"
                              className="w-full text-[#333333]"
                            />
                          </div>

                          {/* Email (Optional line) */}
                          <div className={`flex items-center gap-1 min-w-0 ${!personalInfo.email ? 'print:hidden' : ''}`}>
                            <WordEditableField
                              value={personalInfo.email}
                              onChange={(val) => updatePersonalInfo({ email: val })}
                              placeholder={t('canvas.emailPlaceholder', 'Email liên hệ...')}
                              className="w-full text-[#333333]"
                            />
                          </div>

                          {/* GitHub */}
                          <div className={`flex items-center gap-1 min-w-0 ${!personalInfo.github ? 'print:hidden' : ''}`}>
                            <WordEditableField
                              value={personalInfo.github || ''}
                              onChange={(val) => updatePersonalInfo({ github: val })}
                              placeholder="https://github.com/DuongGB"
                              className="w-full text-[#333333]"
                            />
                          </div>

                          {/* Address / Location */}
                          <div className={`flex items-center gap-1 min-w-0 ${!personalInfo.location ? 'print:hidden' : ''}`}>
                            <WordEditableField
                              value={personalInfo.location}
                              onChange={(val) => updatePersonalInfo({ location: val })}
                              placeholder="Street No. 20, Go Vap District, Ho Chi Minh City"
                              className="w-full text-[#333333]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Divider 1: Separates Personal Info from SUMMARY */}
                    <div 
                      className={`border-b ${headerDividerClass} transition-colors`}
                      style={headerBorderCustomStyle}
                    />

                    {/* SUMMARY Section */}
                    <div className={`space-y-1 ${!personalInfo.summary?.trim() ? 'print:hidden' : ''}`}>
                      <div 
                        className="font-extrabold text-xs sm:text-sm tracking-wider uppercase"
                        style={{ color: headerBorderColor || '#111111' }}
                      >
                        SUMMARY
                      </div>

                      {/* Rich Content Summary Paragraph */}
                      <WordRichEditor
                        value={personalInfo.summary || ''}
                        onChange={(val) => updatePersonalInfo({ summary: val })}
                        placeholder={t('canvas.summaryPlaceholder', 'Đoạn tóm tắt năng lực cốt lõi, kinh nghiệm chuyên môn và mục tiêu nghề nghiệp...')}
                        className="text-xs sm:text-[13px] text-[#333333] leading-relaxed text-justify"
                        onOpenLinkDialog={handleOpenLinkModal}
                      />
                    </div>

                    {/* Divider 2: Separates SUMMARY from Next Sections (only shown when summary is present) */}
                    {Boolean(personalInfo.summary?.trim()) && (
                      <div 
                        className={`border-b ${headerDividerClass} transition-colors`}
                        style={headerBorderCustomStyle}
                      />
                    )}
                  </div>
                )}

                {/* BODY LAYOUT: 1-COLUMN OR 2-COLUMNS */}
                {docLayout === 'two-column' ? (
                  <div className="grid grid-cols-12 gap-6 flex-1">
                    {/* Left Sidebar (4 Cols) */}
                    <div 
                      onDragOver={(e) => {
                        if (draggedIdx === null) return;
                        e.preventDefault();
                        setDragOverCol('left');
                      }}
                      onDragLeave={(e) => {
                        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                        setDragOverCol((prev) => (prev === 'left' ? null : prev));
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedIdx !== null) {
                          handleDropSectionInColumn(draggedIdx, 'left');
                          setDraggedIdx(null);
                          setDragOverCol(null);
                          setDropIndicator(null);
                        }
                      }}
                      className={`${leftColSpan} ${sectionGapClass} border-r border-[#EAEAEA] pr-4 min-h-[60px] transition-all rounded-lg ${
                        dragOverCol === 'left' && draggedIdx !== null && getSectionColumn(sections[draggedIdx]) !== 'left'
                          ? 'bg-blue-50/50 ring-2 ring-blue-400 ring-dashed'
                          : ''
                      }`}
                    >
                      {page.sections
                        .filter((pSec) => {
                          const sec = sections[pSec.sectionIndex];
                          const col = (pSec as any).column || (sec ? getSectionColumn(sec) : 'left');
                          return sec && col === 'left';
                        })
                        .map((pSec) => {
                          const sec = sections[pSec.sectionIndex];
                          return renderSectionBlock(sec, pSec.sectionIndex, true, pSec.showTitle, pSec.itemIndices);
                        })}
                      {isFirstPage && sections.filter((s) => getSectionColumn(s) === 'left').length === 0 && (
                        <div 
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragOverCol('left');
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (draggedIdx !== null) {
                              handleDropSectionInColumn(draggedIdx, 'left');
                              setDraggedIdx(null);
                              setDragOverCol(null);
                              setDropIndicator(null);
                            }
                          }}
                          className={`p-4 border-2 border-dashed rounded-xl text-center text-xs transition-all no-print ${
                            dragOverCol === 'left'
                              ? 'border-blue-500 bg-blue-50/80 text-blue-700 ring-2 ring-blue-300'
                              : 'border-slate-300 bg-slate-50/50 text-slate-500'
                          }`}
                        >
                          <div className="font-semibold mb-1 text-slate-700">
                            {t('canvas.leftColumnName', 'Cột Trái trống')}
                          </div>
                          <p className="text-[11px] text-slate-500 mb-2.5">
                            {t('canvas.dropOrMoveLeftHint', 'Kéo thả khối vào đây hoặc chọn khối để chuyển sang:')}
                          </p>
                          <div className="flex flex-wrap gap-1.5 justify-center">
                            {sections
                              .map((s, originalIdx) => ({ s, originalIdx }))
                              .filter(({ s }) => getSectionColumn(s) === 'right')
                              .map(({ s, originalIdx }) => (
                                <button
                                  key={originalIdx}
                                  type="button"
                                  onClick={() => handleMoveToColumn(originalIdx, 'left')}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-blue-700 bg-white hover:bg-blue-100/80 border border-blue-300 rounded shadow-2xs transition-all"
                                >
                                  <ArrowLeft className="w-3 h-3" />
                                  <span>{s.title}</span>
                                </button>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Main Column (8 Cols) */}
                    <div 
                      onDragOver={(e) => {
                        if (draggedIdx === null) return;
                        e.preventDefault();
                        setDragOverCol('right');
                      }}
                      onDragLeave={(e) => {
                        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                        setDragOverCol((prev) => (prev === 'right' ? null : prev));
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedIdx !== null) {
                          handleDropSectionInColumn(draggedIdx, 'right');
                          setDraggedIdx(null);
                          setDragOverCol(null);
                          setDropIndicator(null);
                        }
                      }}
                      className={`${rightColSpan} ${sectionGapClass} min-h-[60px] transition-all rounded-lg ${
                        dragOverCol === 'right' && draggedIdx !== null && getSectionColumn(sections[draggedIdx]) !== 'right'
                          ? 'bg-blue-50/50 ring-2 ring-blue-400 ring-dashed'
                          : ''
                      }`}
                    >
                      {page.sections
                        .filter((pSec) => {
                          const sec = sections[pSec.sectionIndex];
                          const col = (pSec as any).column || (sec ? getSectionColumn(sec) : 'right');
                          return sec && col === 'right';
                        })
                        .map((pSec) => {
                          const sec = sections[pSec.sectionIndex];
                          return renderSectionBlock(sec, pSec.sectionIndex, false, pSec.showTitle, pSec.itemIndices);
                        })}
                      {isFirstPage && sections.filter((s) => getSectionColumn(s) === 'right').length === 0 && (
                        <div 
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragOverCol('right');
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (draggedIdx !== null) {
                              handleDropSectionInColumn(draggedIdx, 'right');
                              setDraggedIdx(null);
                              setDragOverCol(null);
                              setDropIndicator(null);
                            }
                          }}
                          className={`p-4 border-2 border-dashed rounded-xl text-center text-xs transition-all no-print ${
                            dragOverCol === 'right'
                              ? 'border-blue-500 bg-blue-50/80 text-blue-700 ring-2 ring-blue-300'
                              : 'border-slate-300 bg-slate-50/50 text-slate-500'
                          }`}
                        >
                          <div className="font-semibold mb-1 text-slate-700">
                            {t('canvas.rightColumnName', 'Cột Phải trống')}
                          </div>
                          <p className="text-[11px] text-slate-500 mb-2.5">
                            {t('canvas.dropOrMoveRightHint', 'Kéo thả khối vào đây hoặc chọn khối để chuyển sang:')}
                          </p>
                          <div className="flex flex-wrap gap-1.5 justify-center">
                            {sections
                              .map((s, originalIdx) => ({ s, originalIdx }))
                              .filter(({ s }) => getSectionColumn(s) === 'left')
                              .map(({ s, originalIdx }) => (
                                <button
                                  key={originalIdx}
                                  type="button"
                                  onClick={() => handleMoveToColumn(originalIdx, 'right')}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-blue-700 bg-white hover:bg-blue-100/80 border border-blue-300 rounded shadow-2xs transition-all"
                                >
                                  <span>{s.title}</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* Single Column (Classic ATS Standard) */
                  <div 
                    onDragOver={(e) => {
                      if (draggedIdx === null) return;
                      e.preventDefault();
                    }}
                    className={`${sectionGapClass} flex-1`}
                  >
                    {page.sections.map((pSec) => {
                      const sec = sections[pSec.sectionIndex];
                      if (!sec) return null;
                      return renderSectionBlock(sec, pSec.sectionIndex, false, pSec.showTitle, pSec.itemIndices);
                    })}
                  </div>
                )}
              </div>

              {/* Page Footer (Authentic Word layout page indicator in bottom margin) */}
              <div 
                style={{ 
                  bottom: `${Math.max(10, (docMarginBottom ?? 84) - 34)}px`, 
                  left: `${sideMarginPx}px`, 
                  right: `${sideMarginPx}px` 
                }}
                className="absolute flex items-center justify-between text-[11px] text-slate-400 select-none no-print pointer-events-none"
              >
                <span className="text-[10px] tracking-wider uppercase text-slate-300 font-medium">
                  {t('canvas.a4PaperSize', 'Khổ A4')}
                </span>
                <span className="font-sans font-medium text-slate-400">
                  {t('canvas.pageUnit', 'Trang')} {page.pageNumber} / {totalPages}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* MICROSOFT WORD STATUS BAR (Affixed at the bottom of the canvas) */}
      <footer className="w-full max-w-[794px] mt-4 bg-white border border-[#CBD5E1] rounded-xl px-4 py-2 flex flex-wrap items-center justify-between text-xs text-slate-600 shadow-sm select-none no-print">
        {/* Left Side: Page & Words Count */}
        <div className="flex items-center gap-3">
          <span className="font-medium text-slate-800">{t('canvas.pageUnit', 'Trang')} 1 / {totalPages}</span>
          <span className="w-px h-3.5 bg-slate-300" />
          <span><strong>{wordCount}</strong> {t('canvas.wordUnit', 'từ')}</span>
          <span className="w-px h-3.5 bg-slate-300" />
          <span className="hidden sm:inline">{charCount} {t('canvas.charUnit', 'ký tự')}</span>
          <span className="w-px h-3.5 bg-slate-300 hidden sm:inline" />
          <span className="text-slate-500 hidden md:inline">
            {i18n.language && i18n.language.startsWith('en') ? 'English (Word Standard)' : 'Tiếng Việt (Chuẩn Word)'}
          </span>
          <span className="w-px h-3.5 bg-slate-300 hidden lg:inline" />
          <div className="hidden lg:flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>
              {t('canvas.bottomMarginStandard', 'Lề dưới chuẩn')} ({((docMarginBottom ?? 84) / 37.8).toFixed(1)} cm)
              {totalPages > 1 
                ? ` • ${totalPages} ${t('canvas.pagesCount', 'trang')} (T1: ${pages[0]?.fillRatePercent ?? 95}%)`
                : ` • ${t('canvas.fillRate', 'Đầy')} ${pages[0]?.fillRatePercent ?? 95}%`}
            </span>
          </div>
        </div>

        {/* Right Side: View & Zoom Controls */}
        <div className="flex items-center gap-3">
          {/* Shortcut Quick Guide link */}
          <button
            onClick={() => setIsShortcutModalOpen(true)}
            className="hover:text-blue-600 flex items-center gap-1 font-medium transition-colors"
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>{t('canvas.btnWordShortcuts', 'Phím tắt')}</span>
          </button>

          <span className="w-px h-3.5 bg-slate-300" />

          {/* Zoom Slider */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setZoomLevel(Math.max(70, zoomLevel - 10))}
              className="p-1 hover:bg-slate-100 rounded text-slate-600"
              title={t('common.zoomOut', 'Thu nhỏ')}
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-mono text-xs w-10 text-center font-medium text-slate-800">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel(Math.min(140, zoomLevel + 10))}
              className="p-1 hover:bg-slate-100 rounded text-slate-600"
              title={t('common.zoomIn', 'Phóng to')}
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
      </footer>

      {/* HYPERLINK INSERT MODAL (Ctrl+K) */}
      {isLinkModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in no-print">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-5 border border-slate-200">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-sm text-slate-800">{t('canvas.insertHyperlinkModalTitle', 'Chèn liên kết Hyperlink (Ctrl+K)')}</h3>
              </div>
              <button 
                onClick={() => setIsLinkModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplyLink} className="space-y-3 text-xs">
              {linkText && (
                <div>
                  <label className="block font-medium text-slate-600 mb-1">{t('canvas.linkTextLabel', 'Văn bản hiển thị:')}</label>
                  <input
                    type="text"
                    value={linkText}
                    readOnly
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-600"
                  />
                </div>
              )}
              <div>
                <label className="block font-medium text-slate-700 mb-1">{t('canvas.linkUrlLabel', 'Địa chỉ URL:')}</label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://example.com"
                  autoFocus
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsLinkModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium"
                >
                  {t('common.cancel', 'Hủy')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
                >
                  {t('canvas.btnInsertLink', 'Chèn Link')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WORD SHORTCUTS CHEAT-SHEET MODAL (F1 / Ctrl+/) */}
      {isShortcutModalOpen && (
        <div 
          className="fixed inset-0 bg-black/55 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200 no-print"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsShortcutModalOpen(false);
          }}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl border border-zinc-200/90 w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 1. FIXED HEADER */}
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/60 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#111111] text-white flex items-center justify-center shadow-xs">
                  <Keyboard className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-zinc-900 tracking-tight">
                      {t('canvas.shortcutsTitle', 'Bảng Phím Tắt Soạn Thảo Word')}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-600 border border-zinc-200/60 font-mono">
                      {t('canvas.shortcutsCount', '21 phím tắt')}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    {t('canvas.shortcutsSubtitle', 'Hệ thống phím tắt chuẩn Microsoft Word trên canvas CV Vitaezy')}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsShortcutModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
                title={t('common.close', 'Đóng (Esc)')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 2. SCROLLABLE BODY (Independent scroll, smooth scrollbar) */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 [scrollbar-width:thin] text-xs">
              {/* Nhóm 1: Định dạng văn bản */}
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="text-[10px] font-mono font-bold text-zinc-400">01</span>
                  <h4 className="text-[11px] font-bold text-zinc-800 uppercase tracking-wider">
                    {t('canvas.groupFormatting', 'Định dạng văn bản (Formatting)')}
                  </h4>
                  <span className="h-px bg-zinc-100 flex-1 ml-1" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('canvas.shortcutBold', 'In đậm (Bold)')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + B</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('canvas.shortcutItalic', 'In nghiêng (Italic)')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + I</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('canvas.shortcutUnderline', 'Gạch chân (Underline)')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + U</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('canvas.clearFormat', 'Xóa định dạng')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + Space</kbd>
                  </div>
                </div>
              </div>

              {/* Nhóm 2: Căn chỉnh đoạn văn */}
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="text-[10px] font-mono font-bold text-zinc-400">02</span>
                  <h4 className="text-[11px] font-bold text-zinc-800 uppercase tracking-wider">
                    {t('canvas.groupAlignment', 'Căn chỉnh đoạn văn (Alignment)')}
                  </h4>
                  <span className="h-px bg-zinc-100 flex-1 ml-1" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('editor.alignLeft', 'Căn lề trái')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + L</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('editor.alignCenter', 'Căn giữa')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + E</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('canvas.alignRight', 'Căn lề phải')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + R</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('editor.alignJustify', 'Căn đều hai bên')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + J</kbd>
                  </div>
                </div>
              </div>

              {/* Nhóm 3: Danh sách & Thụt lề */}
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="text-[10px] font-mono font-bold text-zinc-400">03</span>
                  <h4 className="text-[11px] font-bold text-zinc-800 uppercase tracking-wider">
                    {t('canvas.groupLists', 'Danh sách & Thụt lề (Lists & Indent)')}
                  </h4>
                  <span className="h-px bg-zinc-100 flex-1 ml-1" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('editor.indentIncrease', 'Tăng thụt lề')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Tab</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('editor.indentDecrease', 'Giảm thụt lề')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Shift + Tab</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('canvas.shortcutBullet', 'Danh sách chấm')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + Shift + L</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('canvas.shortcutNumber', 'Danh sách số')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + Shift + 7</kbd>
                  </div>
                </div>
              </div>

              {/* Nhóm 4: Thao tác chung */}
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="text-[10px] font-mono font-bold text-zinc-400">04</span>
                  <h4 className="text-[11px] font-bold text-zinc-800 uppercase tracking-wider">
                    {t('canvas.groupUtilities', 'Thao tác & Tiện ích (Utilities)')}
                  </h4>
                  <span className="h-px bg-zinc-100 flex-1 ml-1" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('canvas.insertHyperlink', 'Chèn Link liên kết')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + K</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('portfolio.editor.undoToast', 'Hoàn tác (Undo)')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + Z</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('portfolio.editor.redoToast', 'Làm lại (Redo)')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + Y</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('editor.exportPdf', 'In / Xuất PDF A4')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Ctrl + P</kbd>
                  </div>
                </div>
              </div>

              {/* Nhóm 5: Bố cục & Khối dữ liệu (2 cột & Di chuyển) */}
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="text-[10px] font-mono font-bold text-zinc-400">05</span>
                  <h4 className="text-[11px] font-bold text-zinc-800 uppercase tracking-wider">
                    {t('canvas.groupSections', 'Bố cục & Khối dữ liệu (Layout & Sections)')}
                  </h4>
                  <span className="h-px bg-zinc-100 flex-1 ml-1" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('canvas.shortcutMoveLeft', 'Chuyển sang Cột Trái')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Alt + ←</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('canvas.shortcutMoveRight', 'Chuyển sang Cột Phải')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Alt + →</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('canvas.shortcutMoveUp', 'Di chuyển khối Lên / Xuống')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Alt + ↑ / ↓</kbd>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 bg-zinc-50/70 hover:bg-zinc-100/70 border border-zinc-200/60 hover:border-zinc-300 rounded-xl transition-all">
                    <span className="font-medium text-zinc-700 text-[11px]">{t('canvas.shortcutDuplicate', 'Nhân bản khối Section')}</span>
                    <kbd className="inline-flex items-center px-2 py-0.5 bg-white border border-zinc-200 rounded-md shadow-[0_1.5px_0_1px_rgba(0,0,0,0.04)] font-mono font-bold text-[11px] text-zinc-800 tracking-tight">Alt + D</kbd>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. FIXED FOOTER - GUARANTEED NEVER CUT OFF */}
            <div className="px-6 py-3.5 border-t border-zinc-100 bg-zinc-50/90 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="hidden sm:inline">
                  {t('canvas.shortcutToggleHint', 'Phím tắt nhanh:')}{' '}
                  <kbd className="px-1.5 py-0.5 bg-white border border-zinc-200 rounded text-[10px] font-mono text-zinc-700 font-semibold shadow-2xs">F1</kbd>{' '}
                  {t('canvas.shortcutToggleHintSuffix', 'để bật/tắt')}
                </span>
                <span className="sm:hidden">
                  {t('canvas.shortcutCloseHint', 'Nhấn')}{' '}
                  <kbd className="px-1.5 py-0.5 bg-white border border-zinc-200 rounded text-[10px] font-mono text-zinc-700 font-semibold shadow-2xs">Esc</kbd>{' '}
                  {t('canvas.shortcutCloseHintSuffix', 'để đóng')}
                </span>
              </div>
              <button
                onClick={() => setIsShortcutModalOpen(false)}
                className="px-4 py-2 bg-[#111111] hover:bg-zinc-800 active:scale-[0.98] text-white rounded-xl font-medium text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>{t('canvas.gotIt', 'Đã hiểu')}</span>
                <kbd className="text-[10px] font-mono text-zinc-400 bg-zinc-800/80 px-1.5 py-0.5 rounded">Esc</kbd>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
