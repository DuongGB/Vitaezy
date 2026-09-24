import React from 'react';
import { useTranslation } from 'react-i18next';
import { useGuestCvStore } from '../hooks/useGuestCvStore';

export const WordRuler: React.FC = () => {
  const { t } = useTranslation();
  const { showRuler, docMargins } = useGuestCvStore();

  if (!showRuler) return null;

  // A4 paper is 21cm wide. We create 21 tick marks
  const cmMarks = Array.from({ length: 22 }, (_, i) => i);

  const marginOffset = docMargins === 'narrow' ? '1.2cm' : docMargins === 'wide' ? '2.5cm' : '2.0cm';

  return (
    <div className="word-ruler max-w-[800px] w-full mx-auto mb-2 bg-[#F3F2EE] border border-[#CBD5E1] rounded-t-sm h-6 flex items-end px-4 text-[9px] font-mono text-slate-500 select-none relative shadow-sm">
      {/* Margin indicators (Left & Right markers like Word) */}
      <div 
        className="absolute top-0 bottom-0 bg-blue-100/50 border-r border-blue-400 pointer-events-none"
        style={{ left: '16px', width: marginOffset }}
        title={t('canvas.leftMargin', 'Lề trái')}
      />
      <div 
        className="absolute top-0 bottom-0 bg-blue-100/50 border-l border-blue-400 pointer-events-none"
        style={{ right: '16px', width: marginOffset }}
        title={t('canvas.rightMargin', 'Lề phải')}
      />

      {/* Rulers tick container */}
      <div className="w-full flex justify-between relative z-10">
        {cmMarks.map((cm) => (
          <div key={cm} className="flex flex-col items-center">
            <div className={`w-px ${cm % 5 === 0 ? 'h-3 bg-slate-600' : 'h-1.5 bg-slate-400'}`} />
            {cm % 2 === 0 && <span className="leading-none mt-0.5 text-[8px] text-slate-600">{cm}</span>}
          </div>
        ))}
      </div>
    </div>
  );
};
