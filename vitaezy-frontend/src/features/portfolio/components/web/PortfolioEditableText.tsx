import React, { useState, useRef, useEffect } from 'react';
import { usePortfolioEditor } from '../../context/PortfolioEditorContext';
import { Check, X, Pencil } from 'lucide-react';

export interface PortfolioEditableTextProps {
  textKey: string;
  defaultVi: string;
  defaultEn: string;
  className?: string;
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'div';
  multiline?: boolean;
  style?: React.CSSProperties;
  title?: string;
}

export const PortfolioEditableText: React.FC<PortfolioEditableTextProps> = ({
  textKey,
  defaultVi,
  defaultEn,
  className = '',
  as: Component = 'span',
  multiline = false,
  style,
  title,
}) => {
  const { isEditable, isDarkMode, updateCustomText, tPortfolio } = usePortfolioEditor();
  const currentText = tPortfolio(textKey, defaultVi, defaultEn);

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(currentText);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  // Sync draft when currentText changes from outside
  useEffect(() => {
    if (!isEditing) {
      setDraft(currentText);
    }
  }, [currentText, isEditing]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleCommit = () => {
    setIsEditing(false);
    const trimmed = draft.trim();
    if (trimmed !== currentText) {
      updateCustomText(textKey, trimmed);
    }
  };

  const handleCancel = () => {
    setDraft(currentText);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      handleCommit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  // 1. If not in editor mode, render standard clean text
  if (!isEditable) {
    return (
      <Component className={className} style={style}>
        {currentText}
      </Component>
    );
  }

  // 2. High-contrast editor input styling (Guaranteed readability in both light & dark themes)
  const isBlock = Component === 'h1' || Component === 'h2' || Component === 'h3' || Component === 'p' || Component === 'div';

  if (isEditing) {
    // Explicit high-contrast colors to eliminate black-on-black or white-on-white conflicts
    const explicitBg = isDarkMode ? '#0f172a' : '#ffffff';
    const explicitColor = isDarkMode ? '#f8fafc' : '#0f172a';
    const explicitBorder = '#2563eb';

    const wrapperClass = isBlock
      ? 'relative block w-full z-40 my-1'
      : 'relative inline-flex flex-col flex-1 min-w-[140px] max-w-full z-40 align-middle';

    const Wrapper = isBlock ? 'div' : 'span';

    return (
      <Wrapper className={wrapperClass}>
        {multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={handleCommit}
            onKeyDown={handleKeyDown}
            rows={3}
            className={`w-full rounded-xl border-2 p-2.5 text-xs sm:text-sm outline-none shadow-2xl ring-4 ring-blue-500/25 resize-y ${className}`}
            style={{
              ...style,
              backgroundColor: explicitBg,
              color: explicitColor,
              borderColor: explicitBorder,
              caretColor: '#2563eb',
            }}
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={handleCommit}
            onKeyDown={handleKeyDown}
            className={`w-full rounded-lg border-2 px-2.5 py-1 text-xs sm:text-sm outline-none shadow-2xl ring-4 ring-blue-500/25 ${className}`}
            style={{
              ...style,
              backgroundColor: explicitBg,
              color: explicitColor,
              borderColor: explicitBorder,
              caretColor: '#2563eb',
            }}
          />
        )}

        {/* Floating Quick Action Toolbar */}
        <span 
          onMouseDown={(e) => e.preventDefault()}
          className="absolute z-50 top-full left-0 mt-1.5 flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 text-white border border-slate-700/80 rounded-lg shadow-2xl text-[11px] font-sans font-medium whitespace-nowrap animate-in fade-in zoom-in-95 pointer-events-auto"
        >
          <button
            type="button"
            onClick={handleCommit}
            className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors cursor-pointer shadow-xs"
            title="Lưu thay đổi (Enter)"
          >
            <Check size={12} className="stroke-[2.5]" />
            <span>Lưu</span>
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="flex items-center gap-1 px-1.5 py-0.5 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Hủy bỏ (Esc)"
          >
            <X size={12} />
            <span>Hủy</span>
          </button>
          <span className="text-[10px] text-slate-400 pl-1.5 border-l border-slate-700/80 hidden sm:inline">
            Enter ↵ lưu • Esc hủy
          </span>
        </span>
      </Wrapper>
    );
  }

  // 3. Studio Editable View: sleek hover outline with subtle pencil indicator

  return (
    <Component
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        setIsEditing(true);
      }}
      title={title || 'Nhấp để chỉnh sửa văn bản này'}
      className={`${className} cursor-text hover:outline-dashed hover:outline-2 hover:outline-blue-500/70 hover:outline-offset-2 hover:bg-blue-500/10 rounded-sm px-0.5 transition-all select-text group/edit relative ${
        isBlock ? 'block' : 'inline-flex items-baseline'
      }`}
      style={style}
    >
      <span>{currentText}</span>
      <span 
        className="opacity-0 group-hover/edit:opacity-100 transition-opacity ml-1.5 inline-flex items-center text-blue-500 shrink-0 pointer-events-none align-middle"
        aria-hidden="true"
      >
        <Pencil size={11} className="stroke-[2.2]" />
      </span>
    </Component>
  );
};
