import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverlay
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Section, ThemeConfig } from '@/types';
import { SectionDragOverlay } from '@/shared/ui/SectionDragOverlay';
import { 
  GripVertical, 
  Eye, 
  EyeOff, 
  ArrowUp, 
  ArrowDown, 
  Layers, 
  RotateCcw,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  Award,
  FileText,
  SlidersHorizontal
} from 'lucide-react';
import { notify } from '@/shared/lib/notify';

interface PortfolioSectionOutlineProps {
  sections: Section[];
  themeConfig: ThemeConfig;
  onThemeChange: (config: ThemeConfig) => void;
}

const SECTION_ICON_MAP: Record<string, React.ReactNode> = {
  EXPERIENCE: <Briefcase size={15} className="text-blue-600" />,
  EDUCATION: <GraduationCap size={15} className="text-emerald-600" />,
  SKILL: <Wrench size={15} className="text-amber-600" />,
  PROJECT: <FolderGit2 size={15} className="text-purple-600" />,
  CERTIFICATION: <Award size={15} className="text-rose-600" />,
};

interface SortablePortfolioItemProps {
  section: Section;
  index: number;
  total: number;
  isVisible: boolean;
  currentVariant: 'default' | 'timeline' | 'bento' | 'cards' | 'compact';
  onToggleVisibility: () => void;
  onVariantChange: (variant: 'default' | 'timeline' | 'bento' | 'cards' | 'compact') => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

const SortablePortfolioItem: React.FC<SortablePortfolioItemProps> = ({
  section,
  index,
  total,
  isVisible,
  currentVariant,
  onToggleVisibility,
  onVariantChange,
  onMoveUp,
  onMoveDown,
}) => {
  const { t } = useTranslation();
  const [showVariants, setShowVariants] = useState(false);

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

  const items = Array.isArray(section.content?.items) ? (section.content.items as unknown[]) : [];
  const itemCount = items.length;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-2xl border transition-all p-3 bg-white shadow-2xs ${
        isDragging ? 'opacity-40 ring-2 ring-blue-500 shadow-md' : 'border-gray-200 hover:border-gray-300'
      } ${!isVisible ? 'bg-gray-50/90 opacity-60 border-dashed' : ''}`}
    >
      <div className="flex items-center justify-between gap-2">
        {/* Left: Drag Handle + Icon + Title */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded cursor-grab active:cursor-grabbing transition-colors shrink-0"
            title={t('portfolio.editor.outlineTitle', 'Kéo thả sắp xếp')}
          >
            <GripVertical size={16} />
          </button>

          <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 border border-gray-200/60">
            {SECTION_ICON_MAP[section.type] || <FileText size={14} className="text-gray-600" />}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xs text-gray-900 truncate">
                {section.title || section.type}
              </span>
              <span className="text-[10px] font-mono text-gray-400 hidden sm:inline">
                ({itemCount})
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-gray-500 mt-0.5">
              <span className="capitalize text-blue-600 font-medium">
                {currentVariant === 'bento' ? t('portfolio.editor.variantBento', 'Bento Grid') :
                 currentVariant === 'timeline' ? t('portfolio.editor.variantTimeline', 'Timeline') :
                 currentVariant === 'cards' ? t('portfolio.editor.variantCards', 'Cards') :
                 currentVariant === 'compact' ? t('portfolio.editor.variantCompact', 'Thu gọn') : 
                 t('portfolio.editor.variantDefault', 'Mặc định')}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Variant Selector Toggle Button */}
          <button
            type="button"
            onClick={() => setShowVariants(!showVariants)}
            className={`p-1.5 rounded-lg transition-colors text-xs ${
              showVariants ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
            }`}
            title={t('portfolio.editor.customDisplay', 'Tùy biến hiển thị')}
          >
            <SlidersHorizontal size={13} />
          </button>

          {/* Move Up */}
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index <= 0}
            className={`p-1.5 rounded-lg transition-colors ${
              index > 0 ? 'text-gray-400 hover:text-gray-800 hover:bg-gray-100' : 'text-gray-200 cursor-not-allowed'
            }`}
            title={t('portfolio.editor.moveUp', 'Đẩy lên')}
          >
            <ArrowUp size={13} />
          </button>

          {/* Move Down */}
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index >= total - 1}
            className={`p-1.5 rounded-lg transition-colors ${
              index < total - 1 ? 'text-gray-400 hover:text-gray-800 hover:bg-gray-100' : 'text-gray-200 cursor-not-allowed'
            }`}
            title={t('portfolio.editor.moveDown', 'Đẩy xuống')}
          >
            <ArrowDown size={13} />
          </button>

          {/* Visibility Toggle */}
          <button
            type="button"
            onClick={onToggleVisibility}
            className={`p-1.5 rounded-lg transition-colors ${
              isVisible ? 'text-gray-400 hover:text-gray-800 hover:bg-gray-100' : 'text-amber-600 bg-amber-50 hover:bg-amber-100'
            }`}
            title={isVisible ? t('portfolio.editor.hideSection', 'Ẩn khối này') : t('portfolio.editor.showSection', 'Hiện khối này')}
          >
            {isVisible ? <Eye size={13} /> : <EyeOff size={13} />}
          </button>
        </div>
      </div>

      {/* Dropdown: Section Layout Variant Picker */}
      {showVariants && (
        <div className="mt-2.5 pt-2.5 border-t border-gray-100 animate-in fade-in-50 duration-150">
          <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
            {t('portfolio.editor.customDisplay', 'Chọn kiểu hiển thị:')}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: 'default', label: t('portfolio.editor.variantDefault', 'Mặc định') },
              { id: 'bento', label: t('portfolio.editor.variantBento', 'Lưới Bento') },
              { id: 'timeline', label: t('portfolio.editor.variantTimeline', 'Timeline') },
              { id: 'cards', label: t('portfolio.editor.variantCards', 'Cards') },
              { id: 'compact', label: t('portfolio.editor.variantCompact', 'Thu gọn') },
            ].map((v) => {
              const isActive = currentVariant === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    onVariantChange(v.id as any);
                    setShowVariants(false);
                  }}
                  className={`text-left px-2 py-1.5 rounded-lg text-xs transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export const PortfolioSectionOutline: React.FC<PortfolioSectionOutlineProps> = ({
  sections,
  themeConfig,
  onThemeChange,
}) => {
  const { t } = useTranslation();
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Compute current order of sections based on themeConfig.sectionOrder
  const orderedSections = React.useMemo(() => {
    if (!themeConfig.sectionOrder || themeConfig.sectionOrder.length === 0) {
      return [...sections].sort((a, b) => a.orderIndex - b.orderIndex);
    }

    const orderMap = new Map<string, number>();
    themeConfig.sectionOrder.forEach((id, idx) => orderMap.set(id, idx));

    return [...sections].sort((a, b) => {
      const orderA = orderMap.has(a.id) ? orderMap.get(a.id)! : 999;
      const orderB = orderMap.has(b.id) ? orderMap.get(b.id)! : 999;
      if (orderA !== orderB) return orderA - orderB;
      return a.orderIndex - b.orderIndex;
    });
  }, [sections, themeConfig.sectionOrder]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      const oldIndex = orderedSections.findIndex((s) => s.id === active.id);
      const newIndex = orderedSections.findIndex((s) => s.id === over.id);

      const reordered = arrayMove(orderedSections, oldIndex, newIndex);
      const newOrderIds = reordered.map((s) => s.id);

      onThemeChange({
        ...themeConfig,
        sectionOrder: newOrderIds,
      });
      notify.success(t('portfolio.editor.outlineTitle', 'Đã thay đổi thứ tự hiển thị khối!'));
    }
  };

  const handleMove = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= orderedSections.length) return;
    const reordered = arrayMove(orderedSections, fromIndex, toIndex);
    const newOrderIds = reordered.map((s) => s.id);

    onThemeChange({
      ...themeConfig,
      sectionOrder: newOrderIds,
    });
  };

  const handleToggleVisibility = (sectionId: string) => {
    const currentVis = themeConfig.sectionVisibility || {};
    const isCurrentlyVisible = currentVis[sectionId] !== false;

    const newVisibility = {
      ...currentVis,
      [sectionId]: !isCurrentlyVisible,
    };

    onThemeChange({
      ...themeConfig,
      sectionVisibility: newVisibility,
    });
  };

  const handleVariantChange = (
    sectionId: string,
    variant: 'default' | 'timeline' | 'bento' | 'cards' | 'compact'
  ) => {
    const currentVariants = themeConfig.sectionVariants || {};
    const newVariants = {
      ...currentVariants,
      [sectionId]: variant,
    };

    onThemeChange({
      ...themeConfig,
      sectionVariants: newVariants,
    });
    notify.success(t('portfolio.editor.customDisplay', 'Đã cập nhật kiểu hiển thị khối'));
  };

  const handleResetOrder = () => {
    onThemeChange({
      ...themeConfig,
      sectionOrder: undefined,
      sectionVisibility: undefined,
      sectionVariants: undefined,
    });
    notify.info(t('portfolio.editor.resetOrderToast', 'Đã đặt lại thứ tự các phần về mặc định'));
  };

  const activeSection = orderedSections.find((s) => s.id === activeId) || null;

  return (
    <div className="space-y-4 animate-fade-in select-none">
      {/* Header Info */}
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
            <Layers size={13} className="text-blue-600" />
            <span>{t('portfolio.editor.outlineTitle', 'Thứ tự & Kiểu hiển thị')}</span>
          </h4>
          <p className="text-xs text-gray-500 mt-0.5">
            {t('portfolio.editor.outlineDesc', 'Kéo thả để sắp xếp lại thứ tự xuất hiện các khối trên trang Portfolio.')}
          </p>
        </div>

        {themeConfig.sectionOrder && (
          <button
            type="button"
            onClick={handleResetOrder}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-1 text-[11px]"
            title={t('portfolio.editor.resetOrder', 'Khôi phục thứ tự gốc')}
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">{t('portfolio.editor.resetOrder', 'Khôi phục')}</span>
          </button>
        )}
      </div>

      {orderedSections.length === 0 ? (
        <div className="p-6 text-center border-2 border-dashed border-gray-200 rounded-2xl">
          <Layers size={24} className="text-gray-300 mx-auto mb-2" />
          <p className="text-xs text-gray-500">{t('portfolio.editor.noCvSections', 'Chưa có khối nội dung nào trong CV.')}</p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={orderedSections.map((s) => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2.5">
              {orderedSections.map((section, idx) => {
                const isVisible = (themeConfig.sectionVisibility?.[section.id] ?? section.visible) !== false;
                const variant = themeConfig.sectionVariants?.[section.id] || 'default';

                return (
                  <SortablePortfolioItem
                    key={section.id}
                    section={section}
                    index={idx}
                    total={orderedSections.length}
                    isVisible={isVisible}
                    currentVariant={variant}
                    onToggleVisibility={() => handleToggleVisibility(section.id)}
                    onVariantChange={(newVariant) => handleVariantChange(section.id, newVariant)}
                    onMoveUp={() => handleMove(idx, idx - 1)}
                    onMoveDown={() => handleMove(idx, idx + 1)}
                  />
                );
              })}
            </div>
          </SortableContext>

          <DragOverlay dropAnimation={{
            duration: 200,
            easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
          }}>
            {activeSection ? (
              <SectionDragOverlay
                section={activeSection}
                subtitle={t('portfolio.editor.draggingSubtitle', 'Đang kéo thả trên bố cục Portfolio')}
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
};
