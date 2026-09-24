import React from 'react';
import { useTranslation } from 'react-i18next';
import { Section, ThemeConfig } from '@/types';
import { ExternalLink, Building2 } from 'lucide-react';
import { isColorDark } from '../utils/themeUtils';
import { FormattedDescription } from './FormattedDescription';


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
  themeConfig?: ThemeConfig;
  deviceMode?: 'desktop' | 'tablet' | 'mobile';
  isSidebar?: boolean;
}

export const SectionRenderer: React.FC<SectionRendererProps> = ({ 
  section, 
  isDarkMode = false,
  variant = 'default',
  themeConfig,
  deviceMode = 'desktop',
  isSidebar = false,
}) => {
  const { t } = useTranslation();
  if (!section.visible) return null;

  const isDarkBg = isColorDark(themeConfig?.backgroundColor);
  const isTerminal = variant === 'terminal' || isDarkMode || isDarkBg;
  const isCorporate = variant === 'corporate';
  const isCreative = variant === 'creative';
  const isBento = variant === 'bento';
  const isTimeline = variant === 'timeline';
  const isCards = variant === 'cards';
  const isCompact = variant === 'compact';

  const getGridCols = (desktopCols: string, tabletCols?: string): string => {
    if (deviceMode === 'mobile' || isSidebar) return 'grid-cols-1';
    if (deviceMode === 'tablet') return tabletCols || 'grid-cols-1 md:grid-cols-2';
    return desktopCols;
  };

  const mobilePaddingOverride = (deviceMode === 'mobile' || isSidebar) ? ' !p-3.5' : '';

  // Base card styles adapting to dark/light theme dynamically with modern sleek aesthetics
  const cardBgClass = (isTerminal
    ? 'bg-slate-900/80 border border-slate-800 text-slate-100 shadow-sm rounded-xl p-4'
    : isCreative
    ? (isDarkBg 
        ? 'bg-slate-900/70 rounded-2xl border border-white/10 shadow-xs p-4 hover:border-white/20 transition-all' 
        : 'bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-md hover:border-slate-300 transition-all p-4')
    : isCorporate
    ? 'border-l-4 border-primary pl-4 py-2 bg-transparent'
    : isBento
    ? (isDarkBg 
        ? 'bg-slate-900/90 backdrop-blur-sm rounded-2xl border border-slate-800 shadow-xs p-4' 
        : 'bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200/80 shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:shadow-md transition-all p-4.5')
    : isCards
    ? (isDarkBg ? 'bg-slate-900 rounded-2xl border border-slate-800 shadow-sm p-4' : 'bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all p-4')
    : (isDarkBg ? 'bg-slate-900/60 rounded-xl shadow-xs border border-slate-800 p-4' : 'bg-white rounded-xl shadow-xs border border-slate-100 p-4')) + mobilePaddingOverride;

  const titleColorClass = isTerminal
    ? 'text-primary font-mono'
    : 'text-primary font-bold';

  const subTextColorClass = isTerminal ? 'text-slate-400' : 'text-gray-500';
  const bodyTextColorClass = isTerminal ? 'text-slate-300' : (isDarkBg ? 'text-slate-200' : 'text-gray-700');

  const tlPadding = deviceMode === 'mobile' ? 'pl-4' : 'pl-6';
  const dotOffset = deviceMode === 'mobile' ? '-left-4' : '-left-6';

  const renderContent = () => {
    switch (section.type) {
      case 'EXPERIENCE': {
        const items = (section.content.items as any[]) || [];

        // 1. Bento Grid Variant
        if (isBento) {
          return (
            <div className={`grid ${getGridCols('grid-cols-1 md:grid-cols-2')} gap-4`}>
              {items.map((item, idx) => (
                <div key={item.id || idx} className={cardBgClass}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h4 className="font-bold text-base item-title">{item.position || item.role || item.title}</h4>
                      <div className="text-xs font-semibold text-primary flex items-center gap-1 mt-0.5">
                        <Building2 size={13} />
                        <span>{item.company || item.organization}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full theme-accent-badge shrink-0">
                      {item.duration || (item.startDate ? `${item.startDate} - ${item.endDate || t('common.present', 'Hiện tại')}` : '')}
                    </span>
                  </div>
                  <FormattedDescription 
                    text={item.description || item.summary} 
                    className={`text-xs mt-3 item-body ${bodyTextColorClass}`} 
                  />
                </div>
              ))}
            </div>
          );
        }

        // 2. Timeline Variant
        if (isTimeline) {
          return (
            <div className={`relative ${tlPadding} space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-primary/25`}>
              {items.map((item, idx) => (
                <div key={item.id || idx} className="relative group">
                  <div className={`absolute ${dotOffset} top-1 w-4 h-4 rounded-full border-2 border-white bg-primary shadow-xs ring-4 ring-primary/20 group-hover:scale-110 transition-transform`} />
                  <div className={cardBgClass}>
                    <div className="flex flex-wrap justify-between items-baseline gap-2 mb-1">
                      <h4 className="text-sm font-bold item-title">{item.position || item.role || item.title}</h4>
                      <span className="text-[11px] font-mono theme-accent-badge px-2 py-0.5 rounded-full">
                        {item.duration || (item.startDate ? `${item.startDate} - ${item.endDate || t('common.present', 'Hiện tại')}` : '')}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-primary mb-2">{item.company || item.organization}</div>
                    <FormattedDescription 
                      text={item.description || item.summary} 
                      className={`text-xs mt-2 item-body ${bodyTextColorClass}`} 
                    />
                  </div>
                </div>
              ))}
            </div>
          );
        }

        // 3. Compact Variant
        if (isCompact) {
          return (
            <div className={`divide-y rounded-xl border overflow-hidden ${isDarkBg ? 'bg-slate-900 border-slate-800 divide-slate-800' : 'bg-white border-gray-200 divide-gray-100'}`}>
              {items.map((item, idx) => (
                <div key={item.id || idx} className="p-3 hover:bg-black/5 transition-colors flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="font-bold text-xs truncate item-title">{item.position || item.role || item.title}</div>
                    <div className="text-[11px] text-primary truncate">{item.company || item.organization}</div>
                  </div>
                  <span className="text-[10px] font-mono theme-accent-badge px-2 py-0.5 rounded shrink-0">
                    {item.duration || item.startDate || ''}
                  </span>
                </div>
              ))}
            </div>
          );
        }

        // 4. Default / Standard Variant
        return (
          <div className="space-y-6">
            {items.map((item, idx) => (
              <div 
                key={item.id || idx} 
                className={isTerminal
                  ? 'border-l-2 border-primary/60 pl-4 pb-4 font-mono'
                  : isCorporate
                  ? 'border-b border-slate-200/80 dark:border-slate-800/80 pb-6 last:border-b-0'
                  : isCards
                  ? cardBgClass
                  : 'border-l-2 border-primary/60 pl-4.5 pb-6 last:pb-0 transition-colors'
                }
              >
                <div className="flex flex-wrap justify-between items-baseline gap-2 mb-1.5">
                  <h4 className={`text-base sm:text-lg font-bold tracking-tight item-title ${titleColorClass}`}>
                    {isTerminal && <span className="text-emerald-400 mr-1.5 font-normal">&gt;</span>}
                    {item.position || item.role || item.title}
                  </h4>
                  <span className="text-xs font-mono font-medium px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60 theme-accent-badge shrink-0">
                    {item.duration || (item.startDate ? `${item.startDate} - ${item.endDate || t('common.present', 'Hiện tại')}` : '')}
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-semibold mb-2.5 text-primary flex items-center gap-1.5">
                  <Building2 size={13} className="shrink-0 opacity-80" />
                  <span>{item.company || item.organization}</span>
                </div>
                <FormattedDescription 
                  text={item.description || item.summary} 
                  className={`text-xs sm:text-[13.5px] leading-[1.68] item-body ${bodyTextColorClass}`} 
                />
              </div>
            ))}
          </div>
        );
      }
      
      case 'EDUCATION': {
        const items = (section.content.items as any[]) || [];

        if (isTimeline) {
          return (
            <div className={`relative ${tlPadding} space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-primary/25`}>
              {items.map((item, idx) => (
                <div key={item.id || idx} className="relative group">
                  <div className={`absolute ${dotOffset} top-1.5 w-4 h-4 rounded-full border-2 border-white bg-primary shadow-xs ring-4 ring-primary/20`} />
                  <div className={cardBgClass}>
                    <h4 className="font-bold text-sm item-title">{item.degree || item.major || item.title}</h4>
                    <div className="text-xs text-primary font-medium mt-0.5">{item.institution || item.school || item.university}</div>
                    <div className="text-[11px] font-mono mt-1 opacity-70">{item.duration || item.year || ''}</div>
                  </div>
                </div>
              ))}
            </div>
          );
        }

        return (
          <div className={`grid ${getGridCols('grid-cols-1 md:grid-cols-2')} gap-4`}>
            {items.map((item, idx) => (
              <div key={item.id || idx} className={cardBgClass}>
                <h4 className={`font-semibold text-sm sm:text-base item-title ${titleColorClass}`}>
                  {isTerminal && <span className="text-purple-400 mr-1.5 font-normal">&gt;</span>}
                  {item.degree || item.major || item.title}
                </h4>
                <div className="text-sm font-medium mt-1 text-primary">
                  {item.institution || item.school || item.university}
                </div>
                <div className={`text-xs font-mono mt-1 ${subTextColorClass}`}>
                  {item.duration || (item.startDate ? `${item.startDate} - ${item.endDate || ''}` : item.year || '')}
                  {item.score && ` • ${item.score}`}
                </div>
                {item.description && (
                  <FormattedDescription 
                    text={item.description} 
                    className={`text-xs mt-2 item-body ${bodyTextColorClass}`} 
                  />
                )}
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
            <div className={`grid ${getGridCols('grid-cols-1 sm:grid-cols-2 lg:grid-cols-3', 'grid-cols-1 sm:grid-cols-2')} gap-3.5`}>
              {items.map((item, idx) => {
                const rawDesc = item.description || item.name || '';
                const isCommaList = typeof rawDesc === 'string' && rawDesc.includes(',') && !rawDesc.includes('\n');
                const skillPills = isCommaList ? rawDesc.split(',').map((s: string) => s.trim()).filter(Boolean) : [];

                return (
                  <div key={item.id || idx} className={`${cardBgClass} transition-all duration-200`}>
                    <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-slate-100 dark:border-slate-800/80">
                      <span className={`font-bold text-xs sm:text-[13px] tracking-tight truncate item-title ${titleColorClass}`}>
                        {isTerminal && <span className="text-cyan-400 mr-1">$</span>}
                        {item.category || item.name}
                      </span>
                      {item.level && (
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full border theme-accent-badge font-semibold shrink-0 shadow-2xs">
                          {item.level}
                        </span>
                      )}
                    </div>
                    {skillPills.length > 1 ? (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {skillPills.map((pill: string, pIdx: number) => (
                          <span 
                            key={pIdx} 
                            className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700/60 hover:border-primary/40 transition-colors shadow-2xs"
                          >
                            {pill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <FormattedDescription 
                        text={rawDesc} 
                        className={`text-xs leading-relaxed item-body ${bodyTextColorClass}`} 
                      />
                    )}
                  </div>
                );
              })}
            </div>
          );
        }

        return (
          <div className="flex flex-wrap gap-2">
            {items.map((item, idx) => {
              const label = item.name || item.skill || item.title || (typeof item === 'string' ? item : '');
              return (
                <span 
                  key={item.id || idx} 
                  className="px-3 py-1.5 rounded-xl text-xs font-medium border transition-all theme-accent-badge shadow-2xs hover:scale-[1.02]"
                >
                  {isTerminal && <span className="text-primary mr-1">#</span>}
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
          <div className={`grid gap-4 ${isBento ? getGridCols('grid-cols-1 md:grid-cols-2 lg:grid-cols-3') : getGridCols('grid-cols-1 md:grid-cols-2')}`}>
            {items.map((item, idx) => (
              <div 
                key={item.id || idx} 
                className={`${cardBgClass} flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <h4 className="font-bold text-base item-title text-primary">
                      {isTerminal && <span className="text-emerald-400 mr-1">&gt;</span>}
                      {item.name || item.title}
                    </h4>
                    {item.role && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full shrink-0 border theme-accent-badge">
                        {item.role}
                      </span>
                    )}
                  </div>
                  <FormattedDescription 
                    text={item.description} 
                    className={`text-xs mb-3 item-body ${bodyTextColorClass}`} 
                  />
                  {item.technologies && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {item.technologies.map((tech: string, i: number) => (
                        <span 
                          key={i} 
                          className="text-[10px] px-2 py-0.5 rounded font-mono theme-accent-pill border"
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
                    className="text-xs font-semibold inline-flex items-center gap-1.5 mt-2 text-primary hover:underline"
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
          <div className={`grid ${getGridCols('grid-cols-1 sm:grid-cols-2')} gap-3`}>
            {items.map((item, idx) => (
              <div 
                key={item.id || idx} 
                className={`${cardBgClass} flex items-start gap-3`}
              >
                <div className="w-2.5 h-2.5 rounded-full mt-1 shrink-0 bg-primary" />
                <div>
                  <div className="font-bold text-xs item-title text-primary">{item.name || item.title}</div>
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
                <div key={item.id || idx} className={`${cardBgClass} mb-2`}>
                  <div className="font-semibold text-sm item-title text-primary">{item.title || item.name}</div>
                  {item.subtitle && <div className={`text-xs ${subTextColorClass}`}>{item.subtitle}</div>}
                  {item.description && (
                    <FormattedDescription 
                      text={item.description} 
                      className={`text-xs mt-1 item-body ${bodyTextColorClass}`} 
                    />
                  )}
                </div>
              ))}
            </div>
          );
        }
        const textContent = typeof section.content.text === 'string' 
          ? section.content.text 
          : typeof section.content.summary === 'string' 
          ? section.content.summary 
          : JSON.stringify(section.content);
        return (
          <FormattedDescription 
            text={textContent} 
            className={`text-xs leading-relaxed item-body ${bodyTextColorClass}`} 
          />
        );
      }

    }
  };

  return (
    <section className="mb-8 last:mb-0">
      <h3 className={`font-heading ${isSidebar ? 'text-xs sm:text-[13px] font-bold tracking-wider' : deviceMode === 'mobile' ? 'text-sm font-bold tracking-wide' : 'text-base sm:text-lg font-bold tracking-wider'} mb-4 pb-2.5 uppercase flex items-center gap-2 text-primary border-b border-primary/25 section-title`}>
        {isTerminal && <span className="text-emerald-400 font-mono text-base font-normal">// </span>}
        <span>{section.title}</span>
      </h3>
      {renderContent()}
    </section>
  );
};
