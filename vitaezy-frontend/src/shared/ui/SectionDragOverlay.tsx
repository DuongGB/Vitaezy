import React from 'react';
import { GripVertical, Layers } from 'lucide-react';
import { Section } from '@/types';

interface SectionDragOverlayProps {
  section: Section | null;
  subtitle?: string;
}

export const SectionDragOverlay: React.FC<SectionDragOverlayProps> = ({ section, subtitle }) => {
  if (!section) return null;

  return (
    <div className="w-full max-w-xl bg-white/95 backdrop-blur-md border-2 border-blue-500 rounded-2xl shadow-2xl p-4 cursor-grabbing transform rotate-1 scale-[1.02] transition-all select-none ring-4 ring-blue-500/15 pointer-events-none">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <GripVertical size={18} className="animate-pulse" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                {section.type}
              </span>
              <h4 className="text-sm font-bold text-gray-900 truncate">
                {section.title || 'Khối nội dung'}
              </h4>
            </div>

            {subtitle ? (
              <p className="text-xs text-gray-500 mt-0.5 truncate">{subtitle}</p>
            ) : (
              <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                <Layers size={12} />
                <span>Đang di chuyển vị trí...</span>
              </p>
            )}
          </div>
        </div>

        <div className="px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-semibold shrink-0 shadow-xs">
          Kéo thả
        </div>
      </div>
    </div>
  );
};
