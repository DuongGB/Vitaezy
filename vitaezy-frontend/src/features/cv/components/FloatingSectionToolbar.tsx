import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  GripVertical, 
  ArrowUp, 
  ArrowDown, 
  ArrowRight,
  ArrowLeft,
  Copy, 
  Eye, 
  EyeOff, 
  Trash2, 
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Section } from '@/types';

interface FloatingSectionToolbarProps {
  section: Section;
  dragListeners?: Record<string, any>;
  dragAttributes?: Record<string, any>;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onDuplicate?: () => void;
  onToggleVisibility?: () => void;
  onDelete?: () => void;
  onAiPolish?: () => void;
  column?: 'left' | 'right';
  onToggleColumn?: () => void;
  className?: string;
}

export const FloatingSectionToolbar: React.FC<FloatingSectionToolbarProps> = ({
  section,
  dragListeners,
  dragAttributes,
  isExpanded,
  onToggleExpand,
  onMoveUp,
  onMoveDown,
  canMoveUp = true,
  canMoveDown = true,
  onDuplicate,
  onToggleVisibility,
  onDelete,
  onAiPolish,
  column,
  onToggleColumn,
  className = '',
}) => {
  const { t } = useTranslation();

  return (
    <div 
      className={`flex items-center gap-1 bg-white/95 backdrop-blur-md border border-gray-200/90 rounded-xl shadow-md p-1 select-none transition-all ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Drag Handle */}
      {dragListeners && (
        <button
          type="button"
          {...dragAttributes}
          {...dragListeners}
          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-grab active:cursor-grabbing transition-colors"
          title={t('sectionBlock.dragTooltip', 'Kéo thả để đổi thứ tự khối')}
          aria-label={t('sectionBlock.dragTooltip', 'Kéo thả khối')}
        >
          <GripVertical size={16} />
        </button>
      )}

      {/* Column Switch Button (In 2-column mode) */}
      {onToggleColumn && (
        <button
          type="button"
          onClick={onToggleColumn}
          className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors ${
            column === 'left'
              ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/80'
              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200/80'
          }`}
          title={column === 'left' ? t('canvas.moveToRight', 'Chuyển sang Cột Phải') : t('canvas.moveToLeft', 'Chuyển sang Cột Trái')}
        >
          {column === 'left' ? (
            <>
              <span>{t('canvas.leftColumnName', 'Cột Trái')}</span>
              <ArrowRight size={12} />
            </>
          ) : (
            <>
              <ArrowLeft size={12} />
              <span>{t('canvas.rightColumnName', 'Cột Phải')}</span>
            </>
          )}
        </button>
      )}

      {/* Move Up / Move Down */}
      {onMoveUp && (
        <button
          type="button"
          onClick={onMoveUp}
          disabled={!canMoveUp}
          className={`p-1.5 rounded-lg transition-colors ${
            canMoveUp 
              ? 'text-gray-500 hover:text-gray-900 hover:bg-gray-100' 
              : 'text-gray-300 cursor-not-allowed'
          }`}
          title={t('sectionBlock.moveUp', 'Di chuyển lên trên')}
        >
          <ArrowUp size={14} />
        </button>
      )}

      {onMoveDown && (
        <button
          type="button"
          onClick={onMoveDown}
          disabled={!canMoveDown}
          className={`p-1.5 rounded-lg transition-colors ${
            canMoveDown 
              ? 'text-gray-500 hover:text-gray-900 hover:bg-gray-100' 
              : 'text-gray-300 cursor-not-allowed'
          }`}
          title={t('sectionBlock.moveDown', 'Di chuyển xuống dưới')}
        >
          <ArrowDown size={14} />
        </button>
      )}

      <div className="w-px h-4 bg-gray-200 mx-0.5" />

      {/* AI Assistance Action */}
      {onAiPolish && (
        <button
          type="button"
          onClick={onAiPolish}
          className="p-1.5 text-purple-600 hover:text-purple-800 hover:bg-purple-50 rounded-lg transition-colors flex items-center gap-1"
          title={t('sectionBlock.aiPolish', 'AI tối ưu & gợi ý nội dung khối này')}
        >
          <Sparkles size={14} />
        </button>
      )}

      {/* Duplicate */}
      {onDuplicate && (
        <button
          type="button"
          onClick={onDuplicate}
          className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          title={t('sectionBlock.duplicate', 'Nhân bản khối này')}
        >
          <Copy size={14} />
        </button>
      )}

      {/* Visibility Toggle */}
      {onToggleVisibility && (
        <button
          type="button"
          onClick={onToggleVisibility}
          className={`p-1.5 rounded-lg transition-colors ${
            section.visible
              ? 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              : 'text-amber-600 bg-amber-50 hover:bg-amber-100'
          }`}
          title={section.visible ? t('sectionBlock.hide', 'Ẩn khỏi CV') : t('sectionBlock.show', 'Hiện lại trong CV')}
        >
          {section.visible ? <Eye size={14} /> : <EyeOff size={14} />}
        </button>
      )}

      {/* Delete Section */}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
          title={t('sectionBlock.delete', 'Xóa khối nội dung')}
        >
          <Trash2 size={14} />
        </button>
      )}

      {/* Expand/Collapse Form */}
      {onToggleExpand && (
        <>
          <div className="w-px h-4 bg-gray-200 mx-0.5" />
          <button
            type="button"
            onClick={onToggleExpand}
            className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            title={isExpanded ? t('cvHeader.collapse', 'Thu gọn chi tiết') : t('cvHeader.expand', 'Mở rộng chi tiết')}
          >
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </>
      )}
    </div>
  );
};
