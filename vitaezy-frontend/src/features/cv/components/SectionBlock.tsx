import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Section } from '@/types';
import { SectionFormRenderer } from './forms/SectionFormRenderer';
import { FloatingSectionToolbar } from './FloatingSectionToolbar';
import { useInlineEdit } from '@/shared/hooks/useInlineEdit';
import { 
  Briefcase, 
  GraduationCap, 
  Wrench, 
  FolderGit2, 
  Award, 
  FileText,
  Edit2,
  Check,
  X
} from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { notify } from '@/shared/lib/notify';

interface SectionBlockProps {
  section: Section;
  index?: number;
  totalSections?: number;
  onUpdate: (id: string, data: { title?: string; content?: Record<string, unknown>; visible?: boolean }) => void;
  onDelete: (id: string) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDuplicate?: (section: Section) => void;
  onAiPolish?: (section: Section) => void;
  docLayout?: 'single' | 'two-column';
  onToggleColumn?: (id: string) => void;
}

const SECTION_ICON_MAP: Record<string, React.ReactNode> = {
  EXPERIENCE: <Briefcase size={16} className="text-blue-600" />,
  EDUCATION: <GraduationCap size={16} className="text-emerald-600" />,
  SKILL: <Wrench size={16} className="text-amber-600" />,
  PROJECT: <FolderGit2 size={16} className="text-purple-600" />,
  CERTIFICATION: <Award size={16} className="text-rose-600" />,
};

export const SectionBlock: React.FC<SectionBlockProps> = ({ 
  section, 
  index = 0,
  totalSections = 1,
  onUpdate, 
  onDelete,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onAiPolish,
  docLayout,
  onToggleColumn,
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Inline edit for section title
  const {
    isEditing: isEditingTitle,
    tempValue: tempTitle,
    inputRef: titleInputRef,
    startEditing: startEditingTitle,
    cancelEditing: cancelEditingTitle,
    saveEditing: saveEditingTitle,
    setTempValue: setTempTitle,
    handleKeyDown: handleTitleKeyDown,
  } = useInlineEdit({
    initialValue: section.title || '',
    onSave: (newTitle) => onUpdate(section.id, { title: newTitle }),
    validate: (val) => val.trim().length > 0 || t('sectionBlock.emptyTitleError', 'Tiêu đề không được để trống'),
  });

  const handleDelete = () => {
    notify.confirm({
      title: t('sectionBlock.deleteConfirmTitle', 'Xóa khối nội dung này?'),
      description: t('sectionBlock.deleteConfirmDesc', { title: section.title, defaultValue: `Bạn có chắc muốn xóa khối "${section.title}"? Dữ liệu bên trong khối này sẽ bị loại bỏ.` }),
      confirmText: t('sectionBlock.deleteBtn', 'Xóa khối'),
      cancelText: t('common.cancel', 'Hủy'),
      isDestructive: true,
      onConfirm: () => {
        onDelete(section.id);
        notify.success(t('sectionBlock.deleteSuccess', { title: section.title, defaultValue: `Đã xóa khối "${section.title}"!` }));
      },
    });
  };
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleContentChange = (sectionId: string, content: Record<string, unknown>) => {
    onUpdate(sectionId, { content });
  };

  // Helper summary text
  const items = Array.isArray(section.content?.items) ? (section.content.items as unknown[]) : [];
  const itemCount = items.length;
  const summaryText = itemCount > 0 
    ? t('sectionBlock.itemCount', { count: itemCount, defaultValue: `${itemCount} mục nội dung` })
    : t('sectionBlock.emptyItems', 'Chưa có mục nào (Nhấp mở rộng để thêm)');

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "group relative bg-white border rounded-2xl shadow-xs transition-all duration-200 overflow-visible",
        isDragging && "opacity-40 ring-2 ring-blue-500 shadow-xl",
        !section.visible && "opacity-60 bg-gray-50/80 border-dashed border-gray-300",
        isHovered ? "border-gray-300 shadow-sm" : "border-gray-200/90"
      )}
    >
      {/* Top Bar Header */}
      <div 
        onClick={() => !isEditingTitle && setIsExpanded(!isExpanded)}
        className="flex items-center justify-between p-3.5 sm:p-4 bg-white hover:bg-gray-50/60 rounded-2xl cursor-pointer transition-colors"
      >
        <div className="flex items-center gap-3 flex-1 min-w-0 pr-2">
          {/* Section Icon Box */}
          <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center shrink-0 border border-gray-200/60">
            {SECTION_ICON_MAP[section.type] || <FileText size={16} className="text-gray-600" />}
          </div>

          {/* Section Type Tag */}
          <span className="hidden sm:inline-block text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 border border-gray-200/60 shrink-0">
            {section.type}
          </span>

          {/* Editable Title */}
          <div 
            className="flex-1 min-w-0" 
            onClick={(e) => isEditingTitle && e.stopPropagation()}
          >
            {isEditingTitle ? (
              <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                <input
                  ref={titleInputRef as React.RefObject<HTMLInputElement>}
                  value={tempTitle}
                  onChange={(e) => setTempTitle(e.target.value)}
                  onKeyDown={handleTitleKeyDown}
                  className="text-sm font-bold text-gray-900 bg-white border border-blue-500 ring-2 ring-blue-500/20 rounded-lg px-2 py-0.5 outline-none w-full max-w-sm"
                  placeholder={t('sectionBlock.titlePlaceholder', 'Tiêu đề khối...')}
                />
                <button
                  type="button"
                  onClick={saveEditingTitle}
                  className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50"
                  title={t('sectionBlock.saveTitleHint', 'Lưu (Enter)')}
                >
                  <Check size={15} />
                </button>
                <button
                  type="button"
                  onClick={cancelEditingTitle}
                  className="p-1 rounded-md text-gray-400 hover:bg-gray-100"
                  title={t('sectionBlock.cancelTitleHint', 'Hủy (Esc)')}
                >
                  <X size={15} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group/title min-w-0">
                <span className="font-bold text-sm text-gray-900 truncate">
                  {section.title || t('sectionBlock.untitledSection', 'Chưa đặt tên khối')}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startEditingTitle();
                  }}
                  className="opacity-0 group-hover/title:opacity-100 text-gray-400 hover:text-blue-600 p-0.5 rounded transition-opacity"
                  title={t('sectionBlock.renameTooltip', 'Nhấp để đổi tên khối')}
                >
                  <Edit2 size={12} />
                </button>
                <span className="text-xs text-gray-400 hidden md:inline truncate">• {summaryText}</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Floating Contextual Toolbar */}
        <div onClick={(e) => e.stopPropagation()}>
          <FloatingSectionToolbar
            section={section}
            dragListeners={listeners}
            dragAttributes={attributes}
            isExpanded={isExpanded}
            onToggleExpand={() => setIsExpanded(!isExpanded)}
            onMoveUp={onMoveUp}
            onMoveDown={onMoveDown}
            canMoveUp={index > 0}
            canMoveDown={index < totalSections - 1}
            onDuplicate={onDuplicate ? () => onDuplicate(section) : undefined}
            onToggleVisibility={() => onUpdate(section.id, { visible: !section.visible })}
            onDelete={handleDelete}
            onAiPolish={onAiPolish ? () => onAiPolish(section) : undefined}
            column={docLayout === 'two-column' ? ((section.content as any)?.column || (['SKILL', 'EDUCATION', 'CERTIFICATION'].includes(section.type) ? 'left' : 'right')) : undefined}
            onToggleColumn={docLayout === 'two-column' && onToggleColumn ? () => onToggleColumn(section.id) : undefined}
          />
        </div>
      </div>
      
      {/* Expandable Form Body */}
      {isExpanded && (
        <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/40 rounded-b-2xl animate-in fade-in-50 duration-150">
          <SectionFormRenderer section={section} onChange={handleContentChange} />
        </div>
      )}
    </div>
  );
};
