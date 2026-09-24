import React from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, ChevronDown } from 'lucide-react';

interface PageBreakIndicatorProps {
  pageBreakPositions: number[];
  totalPages: number;
}

export const PageBreakIndicator: React.FC<PageBreakIndicatorProps> = ({
  pageBreakPositions,
  totalPages,
}) => {
  const { t } = useTranslation();
  if (!pageBreakPositions || pageBreakPositions.length === 0) {
    return null;
  }

  return (
    <>
      {pageBreakPositions.map((topPos, index) => {
        const pageNumber = index + 1;
        const nextPage = pageNumber + 1;

        return (
          <div
            key={`word-page-gap-${topPos}-${pageNumber}`}
            style={{ 
              top: `${topPos - 14}px`,
              left: '-28px',
              right: '-28px',
            }}
            className="absolute z-10 pointer-events-none no-print select-none"
            aria-hidden="true"
          >
            {/* 1. Page Number Footer for Previous Page (Affixed to bottom margin of page) */}
            <div 
              style={{ transform: 'translateY(-24px)' }}
              className="flex items-center justify-between px-10 text-[11px] text-slate-400 font-mono"
            >
              <span className="italic text-[10px] text-slate-400">
                {t('canvas.pageEndMarker', { page: pageNumber, defaultValue: `--- Kết thúc trang ${pageNumber} ---` })}
              </span>
              <span className="bg-slate-100/80 px-2 py-0.5 rounded border border-slate-200 text-slate-600 font-semibold shadow-2xs">
                {t('canvas.pageUnit', 'Trang')} {pageNumber} / {totalPages}
              </span>
            </div>

            {/* 2. Sleek Microsoft Word Page Gap Divider (28px height, perfectly centered on boundary) */}
            <div className="w-full h-7 bg-[#EDECE8] border-y border-[#CBD5E1] shadow-2xs flex items-center justify-between px-8">
              {/* Left A4 Marker */}
              <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                <FileText className="w-3 h-3 text-slate-600" />
                <span>{t('canvas.pageGapDivider', 'Khoảng cách trang')}</span>
              </div>

              {/* Center Page Transition Badge */}
              <div className="px-2.5 py-0.5 rounded-full bg-white border border-slate-300 text-slate-700 text-[11px] font-medium flex items-center gap-1.5 shadow-2xs">
                <span className="font-semibold text-slate-900">{t('canvas.pageUnit', 'Trang')} {pageNumber}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
                <span className="font-semibold text-blue-700">{t('canvas.pageUnit', 'Trang')} {nextPage}</span>
              </div>

              {/* Right Dimension Indicator */}
              <div className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                {t('canvas.a4Dimension', 'Khổ A4 (297 mm)')}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};
