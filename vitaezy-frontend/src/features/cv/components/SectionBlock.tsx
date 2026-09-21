import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Section } from '@/types';
import { SectionFormRenderer } from './forms/SectionFormRenderer';
import { GripVertical, ChevronDown, ChevronUp, Eye, EyeOff, Trash2 } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { notify } from '@/shared/lib/notify';

interface SectionBlockProps {
  section: Section;
  onUpdate: (id: string, data: { title?: string; content?: Record<string, unknown>; visible?: boolean }) => void;
  onDelete: (id: string) => void;
}

export const SectionBlock: React.FC<SectionBlockProps> = ({ section, onUpdate, onDelete }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const handleDelete = () => {
    notify.confirm({
      title: 'Xóa khối nội dung này?',
      description: `Bạn có chắc muốn xóa khối "${section.title}"? Dữ liệu bên trong khối này sẽ bị loại bỏ.`,
      confirmText: 'Xóa khối',
      cancelText: 'Hủy',
      isDestructive: true,
      onConfirm: () => {
        onDelete(section.id);
        notify.success(`Đã xóa khối "${section.title}"!`);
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

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={cn(
        "bg-white border rounded-lg shadow-sm mb-4 transition-colors",
        isDragging && "opacity-50 ring-2 ring-blue-500",
        !section.visible && "opacity-75 bg-gray-50"
      )}
    >
      <div className="flex items-center justify-between p-4 border-b bg-gray-50 rounded-t-lg">
        <div className="flex items-center gap-3 flex-1">
          <div {...attributes} {...listeners} className="cursor-grab hover:text-blue-500 text-gray-400">
            <GripVertical size={20} />
          </div>
          <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-800 rounded">
            {section.type}
          </span>
          <input
            className="font-semibold text-gray-800 bg-transparent border-none p-1 hover:bg-gray-200 focus:bg-white rounded outline-none w-1/2"
            value={section.title}
            onChange={(e) => onUpdate(section.id, { title: e.target.value })}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onUpdate(section.id, { visible: !section.visible })}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded"
            title={section.visible ? "Hide section" : "Show section"}
          >
            {section.visible ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
          <button 
            onClick={handleDelete}
            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-100 rounded"
            title="Delete section"
          >
            <Trash2 size={18} />
          </button>
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded"
          >
            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>
      
      {isExpanded && (
        <div className="p-4">
          <SectionFormRenderer section={section} onChange={handleContentChange} />
        </div>
      )}
    </div>
  );
};
