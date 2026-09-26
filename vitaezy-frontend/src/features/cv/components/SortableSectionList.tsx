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
} from '@dnd-kit/sortable';
import { Section } from '@/types';
import { SectionBlock } from './SectionBlock';
import { SectionDragOverlay } from '@/shared/ui/SectionDragOverlay';

interface SortableSectionListProps {
  sections: Section[];
  onReorder: (newOrder: Section[]) => void;
  onUpdate: (id: string, data: { title?: string; content?: Record<string, unknown>; visible?: boolean }) => void;
  onDelete: (id: string) => void;
  onDuplicate?: (section: Section) => void;
  onAiPolish?: (section: Section) => void;
  docLayout?: 'single' | 'two-column';
  onToggleColumn?: (id: string) => void;
}

export const SortableSectionList: React.FC<SortableSectionListProps> = ({ 
  sections, 
  onReorder, 
  onUpdate, 
  onDelete,
  onDuplicate,
  onAiPolish,
  docLayout,
  onToggleColumn,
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

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    
    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex(s => s.id === active.id);
      const newIndex = sections.findIndex(s => s.id === over.id);
      
      const newSections = arrayMove(sections, oldIndex, newIndex).map((s, index) => ({
        ...s,
        orderIndex: index
      }));
      
      onReorder(newSections);
    }
  };

  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    const newSections = arrayMove(sections, index, index - 1).map((s, idx) => ({
      ...s,
      orderIndex: idx
    }));
    onReorder(newSections);
  };

  const handleMoveDown = (index: number) => {
    if (index >= sections.length - 1) return;
    const newSections = arrayMove(sections, index, index + 1).map((s, idx) => ({
      ...s,
      orderIndex: idx
    }));
    onReorder(newSections);
  };

  const activeSection = sections.find((s) => s.id === activeId) || null;

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext 
        items={sections.map(s => s.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3.5">
          {sections.map((section, idx) => (
            <SectionBlock 
              key={section.id} 
              section={section} 
              index={idx}
              totalSections={sections.length}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onMoveUp={() => handleMoveUp(idx)}
              onMoveDown={() => handleMoveDown(idx)}
              onDuplicate={onDuplicate}
              onAiPolish={onAiPolish}
              docLayout={docLayout}
              onToggleColumn={onToggleColumn}
            />
          ))}
        </div>
      </SortableContext>

      <DragOverlay dropAnimation={{
        duration: 200,
        easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
      }}>
        {activeSection ? (
          <SectionDragOverlay 
            section={activeSection} 
            subtitle={`${sections.findIndex(s => s.id === activeSection.id) + 1} / ${sections.length} ${t('sectionBlock.sectionUnit', 'khối')}`} 
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
