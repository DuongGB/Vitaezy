import React from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';

interface SectionRendererProps {
  section: Section;
  isDarkMode?: boolean;
  variant?: 'default' | 'terminal' | 'corporate' | 'creative' | 'minimalist' | 'academic';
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

  // Base card styles based on archetype
  const cardBgClass = isTerminal
    ? 'bg-[#131C31]/90 border border-slate-800 text-slate-100 shadow-sm'
    : isCreative
    ? 'bg-white/95 rounded-2xl border border-pink-100/80 shadow-xs hover:shadow-md transition-all'
    : isCorporate
    ? 'bg-white border-l-2 border-l-teal-700 border-y-0 border-r-0 pl-3 py-1 bg-transparent'
    : 'bg-white rounded-xl shadow-xs border border-gray-100';

  const titleColorClass = isTerminal
    ? 'text-sky-400 font-mono'
    : isCorporate
    ? 'text-teal-900 font-bold'
    : isCreative
    ? 'text-purple-900 font-bold'
    : 'text-primary';

  const subTextColorClass = isTerminal ? 'text-slate-400' : 'text-gray-600';
  const bodyTextColorClass = isTerminal ? 'text-slate-300' : 'text-gray-700';

  const renderContent = () => {
    switch (section.type) {
      case 'EXPERIENCE': {
        const items = (section.content.items as any[]) || [];
        return (
          <div className="space-y-4">
            {items.map((item, idx) => (
              <div 
                key={idx} 
                className={isTerminal
                  ? 'border-l-2 border-sky-500/60 pl-4 pb-4 font-mono'
                  : isCorporate
                  ? 'border-b border-gray-200/80 pb-4 last:border-b-0'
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

        if (hasStructuredItems) {
          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {items.map((item, idx) => (
                <div key={idx} className={`p-3.5 rounded-xl ${
                  isTerminal 
                    ? 'bg-slate-900/60 border border-slate-800 text-slate-200' 
                    : 'border border-gray-100 bg-gray-50/50'
                }`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`font-semibold text-xs font-mono ${titleColorClass}`}>
                      {isTerminal && <span className="text-cyan-400 mr-1">$</span>}
                      {item.category || item.name}
                    </span>
                    {item.level && (
                      <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded border ${
                        isTerminal 
                          ? 'bg-slate-800 text-cyan-300 border-slate-700' 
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item, idx) => (
              <div 
                key={idx} 
                className={`p-4 flex flex-col justify-between transition-all ${
                  isTerminal
                    ? 'bg-[#11192C] border border-slate-800 rounded-xl hover:border-sky-500/50 shadow-xs'
                    : isCreative
                    ? 'bg-white rounded-2xl p-5 border border-pink-100 hover:shadow-lg transition-all shadow-2xs'
                    : 'border border-gray-200 rounded-xl hover:shadow-md bg-white'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className={`font-semibold text-base ${isTerminal ? 'text-slate-100 font-mono' : 'text-gray-900'}`}>
                      {isTerminal && <span className="text-emerald-400 mr-1">&gt;</span>}
                      {item.name || item.title}
                    </h4>
                    {item.role && (
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded shrink-0 border ${
                        isTerminal 
                          ? 'bg-slate-800 text-sky-300 border-slate-700' 
                          : 'bg-primary/10 text-primary border-transparent'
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
                          className={`text-[11px] px-2 py-0.5 rounded font-mono ${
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
                    className={`text-xs font-semibold inline-flex items-center gap-1 mt-2 hover:underline ${
                      isTerminal ? 'text-sky-400' : isCorporate ? 'text-teal-700' : 'text-primary'
                    }`}
                  >
                    <span>{t('common.viewProject', 'Xem dự án')}</span>
                    <span className="text-[10px]">↗</span>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {items.map((item, idx) => (
              <div 
                key={idx} 
                className={`p-3 rounded-xl flex items-start gap-2.5 shadow-2xs ${
                  isTerminal
                    ? 'bg-slate-900/60 border border-slate-800'
                    : 'border border-gray-100 bg-white'
                }`}
              >
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${isTerminal ? 'bg-sky-400' : 'bg-primary'}`} />
                <div>
                  <div className={`font-medium text-xs ${isTerminal ? 'text-slate-100' : 'text-gray-900'}`}>{item.name || item.title}</div>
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
          : 'text-primary border-b-2 border-gray-100'
      }`}>
        {isTerminal && <span className="text-emerald-400 font-mono text-base font-normal">// </span>}
        <span>{section.title}</span>
      </h3>
      {renderContent()}
    </section>
  );
};
