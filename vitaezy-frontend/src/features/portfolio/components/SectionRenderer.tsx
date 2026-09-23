import React from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';
import { ExternalLink, Building2 } from 'lucide-react';

export type SectionVariantType = 
  | 'default' 
  | 'terminal' 
  | 'corporate' 
  | 'creative' 
  | 'minimalist' 
  | 'academic'
  | 'bento'
  | 'timeline'
  | 'cards'
  | 'compact';

interface SectionRendererProps {
  section: Section;
  isDarkMode?: boolean;
  variant?: SectionVariantType;
}

export const SectionRenderer: React.FC<SectionRendererProps> = ({ 
  section, 
  isDarkMode = false,
  variant = 'default' 
}) => {
  const { t } = useTranslation();
  if (!section.visible) return null;

  const isTerminal = variant === 'terminal' || isDarkMode;
  const isCorporate = variant === 'corporate';
  const isCreative = variant === 'creative';
  const isAcademic = variant === 'academic';
  const isBento = variant === 'bento';
  const isTimeline = variant === 'timeline';
  const isCards = variant === 'cards';
  const isCompact = variant === 'compact';

  // Base card styles based on archetype
  const cardBgClass = isTerminal
    ? 'bg-[#131C31]/90 border border-slate-800 text-slate-100 shadow-sm'
    : isCreative
    ? 'bg-white/95 rounded-2xl border border-pink-100/80 shadow-xs hover:shadow-md transition-all'
    : isCorporate
    ? 'bg-white border-l-2 border-l-teal-700 border-y-0 border-r-0 pl-3 py-1 bg-transparent'
    : isBento
    ? 'bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md hover:border-blue-400 transition-all p-5'
    : isCards
    ? 'bg-white rounded-2xl border border-gray-200/90 shadow-sm hover:shadow-md transition-all p-5'
    : 'bg-white rounded-xl shadow-xs border border-gray-100';

  const titleColorClass = isTerminal
    ? 'text-sky-400 font-mono'
    : isCorporate
    ? 'text-teal-900 font-bold'
    : isCreative
    ? 'text-purple-900 font-bold'
    : isBento
    ? 'text-blue-600 font-bold'
    : 'text-primary';

  const subTextColorClass = isTerminal ? 'text-slate-400' : 'text-gray-600';
  const bodyTextColorClass = isTerminal ? 'text-slate-300' : 'text-gray-700';

  const renderContent = () => {
    switch (section.type) {
      case 'EXPERIENCE': {
        const items = (section.content.items as any[]) || [];

        // 1. Bento Grid Variant
        if (isBento) {
          return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {items.map((item, idx) => (
                <div key={idx} className={cardBgClass}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h4 className="font-bold text-base text-gray-900">{item.position || item.role || item.title}</h4>
                      <div className="text-xs font-semibold text-blue-600 flex items-center gap-1 mt-0.5">
                        <Building2 size={13} />
                        <span>{item.company || item.organization}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                      {item.duration || (item.startDate ? `${item.startDate} - ${item.endDate || t('common.present', 'Hiện tại')}` : '')}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line mt-3">
                    {item.description || item.summary}
                  </p>
                </div>
              ))}
            </div>
          );
        }

        // 2. Timeline Variant
        if (isTimeline) {
          return (
            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-blue-200">
              {items.map((item, idx) => (
                <div key={idx} className="relative group">
                  <div className="absolute -left-6 top-1 w-4 h-4 rounded-full border-2 border-white bg-blue-600 shadow-xs ring-4 ring-blue-100 group-hover:scale-110 transition-transform" />
                  <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs hover:shadow-xs transition-all">
                    <div className="flex flex-wrap justify-between items-baseline gap-2 mb-1">
                      <h4 className="text-sm font-bold text-gray-900">{item.position || item.role || item.title}</h4>
                      <span className="text-[11px] font-mono text-gray-500">
                        {item.duration || (item.startDate ? `${item.startDate} - ${item.endDate || t('common.present', 'Hiện tại')}` : '')}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-blue-600 mb-2">{item.company || item.organization}</div>
                    <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">
                      {item.description || item.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          );
        }

        // 3. Compact Variant
        if (isCompact) {
          return (
            <div className="divide-y divide-gray-100 bg-white rounded-xl border border-gray-200 overflow-hidden">
              {items.map((item, idx) => (
                <div key={idx} className="p-3 hover:bg-gray-50/70 transition-colors flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-gray-900 truncate">{item.position || item.role || item.title}</div>
                    <div className="text-[11px] text-gray-500 truncate">{item.company || item.organization}</div>
                  </div>
                  <span className="text-[10px] font-mono text-gray-500 shrink-0">
                    {item.duration || item.startDate || ''}
                  </span>
                </div>
              ))}
            </div>
          );
        }

        // 4. Default / Standard Variant
        return (
          <div className="space-y-4">
            {items.map((item, idx) => (
              <div 
                key={idx} 
                className={isTerminal
                  ? 'border-l-2 border-sky-500/60 pl-4 pb-4 font-mono'
                  : isCorporate
                  ? 'border-b border-gray-200/80 pb-4 last:border-b-0'
                  : isCards
                  ? 'bg-white rounded-2xl border border-gray-200 p-5 shadow-xs'
                  : 'border-l-2 border-primary pl-4 pb-4'
                }
              >
                <div className="flex flex-wrap justify-between items-baseline gap-2 mb-1">
                  <h4 className={`text-base font-bold ${titleColorClass}`}>
                    {isTerminal && <span className="text-emerald-400 mr-1.5 font-normal">&gt;</span>}
                    {item.position || item.role || item.title}
                  </h4>
                  <span className={`text-xs font-mono px-2 py-0.5 rounded ${
                    isTerminal 
                      ? 'bg-slate-800/80 text-cyan-300 border border-slate-700' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {item.duration || (item.startDate ? `${item.startDate} - ${item.endDate || t('common.present', 'Hiện tại')}` : '')}
                  </span>
                </div>
                <div className={`text-sm font-semibold mb-2 ${isTerminal ? 'text-slate-300' : isCorporate ? 'text-teal-800' : 'text-gray-800'}`}>
                  {item.company || item.organization}
                </div>
                <p className={`text-xs sm:text-sm whitespace-pre-line leading-relaxed ${bodyTextColorClass}`}>
                  {item.description || item.summary}
                </p>
              </div>
            ))}
          </div>
        );
      }
      
      case 'EDUCATION': {
        const items = (section.content.items as any[]) || [];

        if (isTimeline) {
          return (
            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-emerald-200">
              {items.map((item, idx) => (
                <div key={idx} className="relative group">
                  <div className="absolute -left-6 top-1.5 w-4 h-4 rounded-full border-2 border-white bg-emerald-600 shadow-xs ring-4 ring-emerald-100" />
                  <div className="bg-white rounded-xl border border-gray-200 p-3.5 shadow-2xs">
                    <h4 className="font-bold text-sm text-gray-900">{item.degree || item.major || item.title}</h4>
                    <div className="text-xs text-gray-600 mt-0.5">{item.institution || item.school || item.university}</div>
                    <div className="text-[11px] font-mono text-gray-400 mt-1">{item.duration || item.year || ''}</div>
                  </div>
                </div>
              ))}
            </div>
          );
        }

        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item, idx) => (
              <div key={idx} className={`p-4 ${cardBgClass}`}>
                <h4 className={`font-semibold text-sm sm:text-base ${titleColorClass}`}>
                  {isTerminal && <span className="text-purple-400 mr-1.5 font-normal">&gt;</span>}
                  {item.degree || item.major || item.title}
                </h4>
                <div className={`text-sm font-medium mt-1 ${isTerminal ? 'text-slate-300' : 'text-gray-800'}`}>
                  {item.institution || item.school || item.university}
                </div>
                <div className={`text-xs font-mono mt-1 ${subTextColorClass}`}>
                  {item.duration || (item.startDate ? `${item.startDate} - ${item.endDate || ''}` : item.year || '')}
                </div>
                {item.description && <p className={`text-xs mt-2 leading-relaxed ${bodyTextColorClass}`}>{item.description}</p>}
              </div>
            ))}
          </div>
        );
      }

      case 'SKILL': {
        const items = (section.content.items as any[]) || [];
        const hasStructuredItems = items.some(item => item.category || item.description);

        if (isBento || hasStructuredItems) {
          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {items.map((item, idx) => (
                <div key={idx} className={`p-3.5 rounded-xl transition-all ${
                  isTerminal 
                    ? 'bg-slate-900/60 border border-slate-800 text-slate-200' 
                    : isBento
                    ? 'bg-white rounded-2xl border border-gray-200/90 shadow-2xs hover:shadow-xs hover:border-blue-300 p-4'
                    : 'border border-gray-100 bg-gray-50/50'
                }`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`font-bold text-xs ${isBento ? 'text-gray-900' : titleColorClass}`}>
                      {isTerminal && <span className="text-cyan-400 mr-1">$</span>}
                      {item.category || item.name}
                    </span>
                    {item.level && (
                      <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded border ${
                        isTerminal 
                          ? 'bg-slate-800 text-cyan-300 border-slate-700' 
                          : isBento
                          ? 'bg-blue-50 text-blue-700 border-blue-200 font-semibold'
                          : 'bg-white text-gray-600 border-gray-200'
                      }`}>
                        {item.level}
                      </span>
                    )}
                  </div>
                  <p className={`text-xs leading-relaxed ${bodyTextColorClass}`}>{item.description || item.name}</p>
                </div>
              ))}
            </div>
          );
        }

        return (
          <div className="flex flex-wrap gap-2">
            {items.map((item, idx) => {
              const label = item.name || item.skill || item.title || (typeof item === 'string' ? item : '');
              return (
                <span 
                  key={idx} 
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                    isTerminal
                      ? 'bg-sky-950/40 text-sky-300 border-sky-800/60 font-mono'
                      : isCorporate
                      ? 'bg-teal-50 text-teal-800 border-teal-200/80'
                      : isCreative
                      ? 'bg-gradient-to-r from-pink-50 to-purple-50 text-purple-700 border-purple-200/60'
                      : isBento
                      ? 'bg-white shadow-2xs hover:shadow-xs border-gray-200 text-gray-800 hover:border-blue-500'
                      : 'bg-secondary bg-opacity-10 text-secondary border-secondary/20'
                  }`}
                >
                  {isTerminal && <span className="text-sky-500 mr-1">#</span>}
                  {label}
                </span>
              );
            })}
          </div>
        );
      }

      case 'PROJECT': {
        const items = (section.content.items as any[]) || [];

        return (
          <div className={`grid gap-4 ${isBento ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'}`}>
            {items.map((item, idx) => (
              <div 
                key={idx} 
                className={`flex flex-col justify-between transition-all ${
                  isTerminal
                    ? 'p-4 bg-[#11192C] border border-slate-800 rounded-xl hover:border-sky-500/50 shadow-xs'
                    : isCreative
                    ? 'p-5 bg-white rounded-2xl border border-pink-100 hover:shadow-lg transition-all shadow-2xs'
                    : isBento
                    ? 'p-5 bg-white rounded-2xl border border-gray-200/90 hover:shadow-md hover:border-blue-400 shadow-2xs'
                    : 'p-4 border border-gray-200 rounded-xl hover:shadow-md bg-white'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <h4 className={`font-bold text-base ${isTerminal ? 'text-slate-100 font-mono' : 'text-gray-900'}`}>
                      {isTerminal && <span className="text-emerald-400 mr-1">&gt;</span>}
                      {item.name || item.title}
                    </h4>
                    {item.role && (
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full shrink-0 border ${
                        isTerminal 
                          ? 'bg-slate-800 text-sky-300 border-slate-700' 
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {item.role}
                      </span>
                    )}
                  </div>
                  <p className={`text-xs mb-3 leading-relaxed ${bodyTextColorClass}`}>{item.description}</p>
                  {item.technologies && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {item.technologies.map((tech: string, i: number) => (
                        <span 
                          key={i} 
                          className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                            isTerminal 
                              ? 'bg-slate-800/80 text-cyan-300 border border-slate-700/60' 
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {item.link && (
                  <a 
                    href={item.link} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={`text-xs font-semibold inline-flex items-center gap-1.5 mt-2 hover:underline ${
                      isTerminal ? 'text-sky-400' : isCorporate ? 'text-teal-700' : 'text-blue-600'
                    }`}
                  >
                    <span>{t('common.viewProject', 'Xem dự án')}</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            ))}
          </div>
        );
      }

      case 'CERTIFICATION': {
        const items = (section.content.items as any[]) || [];
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {items.map((item, idx) => (
              <div 
                key={idx} 
                className={`p-3.5 rounded-xl flex items-start gap-3 shadow-2xs ${
                  isTerminal
                    ? 'bg-slate-900/60 border border-slate-800'
                    : isBento
                    ? 'bg-white rounded-2xl border border-gray-200/90 p-4 hover:border-blue-300'
                    : 'border border-gray-100 bg-white'
                }`}
              >
                <div className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${isTerminal ? 'bg-sky-400' : 'bg-blue-600'}`} />
                <div>
                  <div className={`font-bold text-xs ${isTerminal ? 'text-slate-100' : 'text-gray-900'}`}>{item.name || item.title}</div>
                  <div className={`text-[11px] mt-0.5 ${subTextColorClass}`}>
                    {item.issuer || item.organization} {item.date || item.year ? `• ${item.date || item.year}` : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      }

      case 'CUSTOM':
      default: {
        if (Array.isArray(section.content.items)) {
          return (
            <div className="space-y-3">
              {(section.content.items as any[]).map((item, idx) => (
                <div key={idx} className={`pb-2.5 last:border-b-0 ${isTerminal ? 'border-b border-slate-800' : 'border-b border-gray-100'}`}>
                  <div className={`font-semibold text-sm ${isTerminal ? 'text-slate-100' : 'text-gray-900'}`}>{item.title || item.name}</div>
                  {item.subtitle && <div className={`text-xs ${subTextColorClass}`}>{item.subtitle}</div>}
                  {item.description && <p className={`text-xs mt-1 leading-relaxed ${bodyTextColorClass}`}>{item.description}</p>}
                </div>
              ))}
            </div>
          );
        }
        return (
          <div className={`prose max-w-none text-xs leading-relaxed whitespace-pre-wrap ${bodyTextColorClass}`}>
            {typeof section.content.text === 'string' ? section.content.text : JSON.stringify(section.content)}
          </div>
        );
      }
    }
  };

  return (
    <section className="mb-8">
      <h3 className={`font-heading text-xl sm:text-2xl font-bold mb-4 pb-2 uppercase tracking-wider flex items-center gap-2 ${
        isTerminal
          ? 'text-sky-400 border-b border-slate-800 font-mono'
          : isCorporate
          ? 'text-teal-900 border-b-2 border-teal-700/60 font-serif'
          : isCreative
          ? 'text-purple-900 border-b-2 border-pink-200'
          : isAcademic
          ? 'text-indigo-950 border-b-2 border-indigo-950/30 font-serif'
          : isBento
          ? 'text-gray-900 border-b-2 border-blue-500/20'
          : 'text-primary border-b-2 border-gray-100'
      }`}>
        {isTerminal && <span className="text-emerald-400 font-mono text-base font-normal">// </span>}
        <span>{section.title}</span>
      </h3>
      {renderContent()}
    </section>
  );
};
