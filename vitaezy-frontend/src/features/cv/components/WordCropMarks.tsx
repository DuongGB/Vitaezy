import React from 'react';

interface WordCropMarksProps {
  marginType?: 'normal' | 'narrow' | 'wide' | string;
  marginTop?: number;
  marginBottom?: number;
  sideMargin?: number;
}

/**
 * Microsoft Word Margin Crop Marks (4 L-shaped corner indicators)
 * Exactly matches Microsoft Word's Print Layout View margins.
 */
export const WordCropMarks: React.FC<WordCropMarksProps> = ({ 
  marginType = 'normal',
  marginTop,
  marginBottom,
  sideMargin,
}) => {
  // Compute authentic Microsoft Word Print Layout margins
  const defaultTop = marginType === 'narrow' ? 52 : marginType === 'wide' ? 96 : 84;
  const defaultBottom = marginType === 'narrow' ? 52 : marginType === 'wide' ? 96 : 84;
  const defaultSide = marginType === 'narrow' ? 48 : marginType === 'wide' ? 96 : 72;

  const top = marginTop ?? defaultTop;
  const bottom = marginBottom ?? defaultBottom;
  const left = sideMargin ?? defaultSide;
  const right = sideMargin ?? defaultSide;

  return (
    <div className="pointer-events-none no-print select-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Top-Left Corner Mark: Horizontal line rightwards, Vertical line downwards */}
      <div 
        style={{ top: `${top}px`, left: `${left}px` }} 
        className="absolute w-4 h-4 border-t border-l border-slate-400/80" 
      />

      {/* Top-Right Corner Mark: Horizontal line leftwards, Vertical line downwards */}
      <div 
        style={{ top: `${top}px`, right: `${right}px` }} 
        className="absolute w-4 h-4 border-t border-r border-slate-400/80" 
      />

      {/* Bottom-Left Corner Mark: Horizontal line rightwards, Vertical line upwards */}
      <div 
        style={{ bottom: `${bottom}px`, left: `${left}px` }} 
        className="absolute w-4 h-4 border-b border-l border-slate-400/80" 
      />

      {/* Bottom-Right Corner Mark: Horizontal line leftwards, Vertical line upwards */}
      <div 
        style={{ bottom: `${bottom}px`, right: `${right}px` }} 
        className="absolute w-4 h-4 border-b border-r border-slate-400/80" 
      />
    </div>
  );
};

