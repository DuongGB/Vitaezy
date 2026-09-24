import React from 'react';
import { Section, Template, ThemeConfig } from '@/types';
import { SectionRenderer } from './SectionRenderer';
import { GraduationCap, Terminal } from 'lucide-react';
import { isColorDark } from '../utils/themeUtils';
import { FormattedDescription } from './FormattedDescription';


interface TemplateRendererProps {
  sections: Section[];
  template: Template;
  themeConfig: ThemeConfig;
  userName?: string;
  userAvatar?: string | null;
  cvTitle?: string;
  targetPosition?: string;
  deviceMode?: 'desktop' | 'tablet' | 'mobile';
}

export const TemplateRenderer: React.FC<TemplateRendererProps> = ({
  sections,
  template,
  themeConfig,
  userName,
  userAvatar,
  cvTitle,
  targetPosition,
  deviceMode,
}) => {
  const getOuterPadding = () => {
    if (deviceMode === 'mobile') return 'p-3 my-2';
    if (deviceMode === 'tablet') return 'p-4 my-3';
    return 'p-4 sm:p-8 my-4 sm:my-8';
  };

  const getInnerPadding = () => {
    if (deviceMode === 'mobile') return 'p-3';
    if (deviceMode === 'tablet') return 'p-4 sm:p-6';
    return 'p-6 sm:p-10';
  };
  // 1. Strict Avatar Validation:
  const templateAllowsPhoto = template.layoutConfig?.showPhoto !== false;
  const hasPhoto = Boolean(userAvatar && typeof userAvatar === 'string' && userAvatar.trim() !== '');
  const shouldShowPhoto = templateAllowsPhoto && hasPhoto;

  // 2. Identify exact Template Archetype
  const templateName = (template.name || '').toLowerCase();
  const templateCategory = template.category || 'TECH';
  const layoutType = (template.layoutConfig?.layout as string) || (template.layoutConfig?.type as string) || 'single-column';
  const headerStyle = (template.layoutConfig?.headerStyle as string) || 'compact';
  const isDarkModeConfig = Boolean(template.layoutConfig?.darkMode) || templateName.includes('dark');

  const isDeveloperDark = isDarkModeConfig || templateName.includes('developer dark') || headerStyle === 'full-width';
  const isCorporateClassic = templateName.includes('corporate') || headerStyle === 'traditional';
  const isExecutiveBrief = templateName.includes('executive') || headerStyle === 'sidebar' || template.layoutConfig?.accentPosition === 'sidebar';
  const isCreativeCanvas = templateCategory === 'CREATIVE' || templateName.includes('creative') || headerStyle === 'hero';
  const isPortfolioShowcase = templateName.includes('showcase') || layoutType === 'masonry';
  const isAcademic = templateCategory === 'ACADEMIC' || templateName.includes('academic');
  const isMinimalistPro = !isDeveloperDark && !isCorporateClassic && !isExecutiveBrief && !isCreativeCanvas && !isPortfolioShowcase && !isAcademic;

  const isTwoColumn = isExecutiveBrief || isCreativeCanvas || layoutType === 'two-column';

  // 3. Effective Candidate Identity (priority to custom portfolio overrides)
  const candidateName = (themeConfig.customName && themeConfig.customName.trim() !== '')
    ? themeConfig.customName
    : (userName && userName.trim() !== '' ? userName : 'Ứng viên Vitaezy');

  const candidatePosition = (themeConfig.customPosition && themeConfig.customPosition.trim() !== '')
    ? themeConfig.customPosition
    : (targetPosition || cvTitle || 'Chuyên gia chuyên môn');

  const candidateBio = themeConfig.customBio;

  // 4. Content Source: Use customSections if user edited content in Portfolio, else fallback to CV sections
  const rawSections = (themeConfig.customSections && themeConfig.customSections.length > 0)
    ? themeConfig.customSections
    : sections;

  // 5. Section filtering & sorting with Portfolio themeConfig overrides
  const sortedSections = React.useMemo(() => {
    const visibleSections = rawSections.filter((s) => {
      if (themeConfig.sectionVisibility && themeConfig.sectionVisibility[s.id] !== undefined) {
        return themeConfig.sectionVisibility[s.id];
      }
      return s.visible !== false;
    });

    if (themeConfig.sectionOrder && themeConfig.sectionOrder.length > 0) {
      const orderMap = new Map<string, number>();
      themeConfig.sectionOrder.forEach((id, idx) => orderMap.set(id, idx));

      return [...visibleSections].sort((a, b) => {
        const orderA = orderMap.has(a.id) ? orderMap.get(a.id)! : 999;
        const orderB = orderMap.has(b.id) ? orderMap.get(b.id)! : 999;
        if (orderA !== orderB) return orderA - orderB;
        return a.orderIndex - b.orderIndex;
      });
    }

    return [...visibleSections].sort((a, b) => a.orderIndex - b.orderIndex);
  }, [rawSections, themeConfig.sectionOrder, themeConfig.sectionVisibility]);

  const getVariant = (sectionId: string, defaultVariant: any) => {
    return themeConfig.sectionVariants?.[sectionId] || defaultVariant;
  };

  // Color Resolution
  const primaryColor = themeConfig.primaryColor || (isDeveloperDark ? '#38BDF8' : isCorporateClassic ? '#0f766e' : '#2563eb');
  const secondaryColor = themeConfig.secondaryColor || (isDeveloperDark ? '#818CF8' : '#06b6d4');
  const defaultBg = isDeveloperDark ? '#0B0F19' : isCorporateClassic ? '#F8F9FA' : isAcademic ? '#FCFBF7' : '#F8FAFC';
  const effectiveBg = themeConfig.backgroundColor || defaultBg;
  const isDarkTheme = isColorDark(effectiveBg);
  const defaultText = isDarkTheme ? '#F1F5F9' : '#0F172A';
  const effectiveText = themeConfig.textColor || defaultText;

  // Typography Resolution
  const defaultFontFamily = isDeveloperDark 
    ? "'Fira Code', 'JetBrains Mono', monospace" 
    : isAcademic 
    ? "'Merriweather', 'Lora', Georgia, serif" 
    : "'Plus Jakarta Sans', 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  const effectiveFontFamily = themeConfig.fontFamily || defaultFontFamily;
  const effectiveHeadingFontFamily = themeConfig.headingFontFamily || themeConfig.fontFamily || (isAcademic ? "'Merriweather', 'Lora', serif" : "'Plus Jakarta Sans', 'Geist', -apple-system, sans-serif");

  const cssVariables = {
    '--theme-primary': primaryColor,
    '--theme-secondary': secondaryColor,
    '--theme-bg': effectiveBg,
    '--theme-text': effectiveText,
    '--theme-font': effectiveFontFamily,
    '--theme-font-heading': effectiveHeadingFontFamily,
  } as React.CSSProperties;

  const fontSizeModifier = `font-size-${themeConfig.fontSize || 'medium'}`;
  const cardSurfaceClass = isDarkTheme
    ? 'bg-slate-900/90 text-slate-100 border-slate-800'
    : 'bg-white/95 text-gray-900 border-gray-200/80';


  const responsivePreviewClass = deviceMode === 'mobile' 
    ? 'portfolio-mobile-preview' 
    : deviceMode === 'tablet' 
    ? 'portfolio-tablet-preview' 
    : '';

  return (
    <div 
      className={`portfolio-root min-h-screen transition-colors ${fontSizeModifier} ${responsivePreviewClass}`}
      style={{
        ...cssVariables,
        backgroundColor: effectiveBg,
        color: effectiveText,
        fontFamily: effectiveFontFamily,
      }}
    >
      <style>{`
        .portfolio-root {
          background-color: var(--theme-bg);
          color: var(--theme-text);
          font-family: var(--theme-font);
          letter-spacing: -0.011em;
          -webkit-font-smoothing: antialiased;
        }
        .portfolio-root .font-heading {
          font-family: var(--theme-font-heading);
          letter-spacing: -0.025em;
        }
        .portfolio-root.font-size-small {
          font-size: 0.875rem;
          line-height: 1.58;
        }
        .portfolio-root.font-size-small h1 { font-size: 1.75rem; line-height: 1.2; }
        .portfolio-root.font-size-small h2 { font-size: 1.2rem; line-height: 1.3; }
        .portfolio-root.font-size-small h3 { font-size: 1.05rem; line-height: 1.35; }
        
        .portfolio-root.font-size-medium {
          font-size: 0.9375rem;
          line-height: 1.68;
        }
        .portfolio-root.font-size-medium h1 { font-size: 2.125rem; line-height: 1.2; }
        .portfolio-root.font-size-medium h2 { font-size: 1.35rem; line-height: 1.3; }
        .portfolio-root.font-size-medium h3 { font-size: 1.15rem; line-height: 1.35; }
        
        .portfolio-root.font-size-large {
          font-size: 1.0625rem;
          line-height: 1.75;
        }
        .portfolio-root.font-size-large h1 { font-size: 2.5rem; line-height: 1.2; }
        .portfolio-root.font-size-large h2 { font-size: 1.55rem; line-height: 1.3; }
        .portfolio-root.font-size-large h3 { font-size: 1.28rem; line-height: 1.35; }

        /* Mobile preview responsive overrides */
        .portfolio-root.portfolio-mobile-preview {
          font-size: 0.875rem;
        }
        .portfolio-root.portfolio-mobile-preview h1 {
          font-size: clamp(1.25rem, 5vw, 1.75rem) !important;
          word-break: break-word;
          letter-spacing: 0.02em;
        }
        .portfolio-root.portfolio-mobile-preview h2 {
          font-size: clamp(0.875rem, 3.5vw, 1.125rem) !important;
        }
        .portfolio-root.portfolio-mobile-preview h3 {
          font-size: clamp(0.8rem, 3vw, 1rem) !important;
        }
        .portfolio-root.portfolio-mobile-preview .section-title {
          font-size: 0.875rem !important;
          letter-spacing: 0.05em;
        }

        /* Tablet preview responsive overrides */
        .portfolio-root.portfolio-tablet-preview h1 {
          font-size: clamp(1.5rem, 4vw, 2rem) !important;
          word-break: break-word;
        }
        .portfolio-root.portfolio-tablet-preview h2 {
          font-size: clamp(1rem, 3vw, 1.35rem) !important;
        }

        .text-primary { color: var(--theme-primary) !important; }
        .bg-primary { background-color: var(--theme-primary) !important; }
        .border-primary { border-color: var(--theme-primary) !important; }
        .text-secondary { color: var(--theme-secondary) !important; }
        .bg-secondary { background-color: var(--theme-secondary) !important; }
      `}</style>

      {/* ========================================================================= */}
      {/* 1. DEVELOPER DARK ARCHETYPE (Terminal Window, Dark Mode, No Photo)        */}
      {/* ========================================================================= */}
      {isDeveloperDark && (
        <div className={`max-w-5xl mx-auto ${getOuterPadding()}`}>
          <div className="bg-[#0F172A] rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-mono text-slate-100">
            {/* MacOS Terminal Window Top Bar */}
            <div className="bg-[#1E293B] px-4 py-3 border-b border-slate-800 flex items-center justify-between select-none">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#EF4444] inline-block shadow-xs" />
                <span className="w-3 h-3 rounded-full bg-[#F59E0B] inline-block shadow-xs" />
                <span className="w-3 h-3 rounded-full bg-[#10B981] inline-block shadow-xs" />
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Terminal size={13} style={{ color: primaryColor }} />
                <span>dev.vitaezy.io ~ {candidateName.toLowerCase().replace(/\s+/g, '-')} (bash)</span>
              </div>
            </div>

            {/* Terminal CLI Header Body */}
            <header className={`${getInnerPadding()} border-b border-slate-800 bg-[#0B0F19]/60`}>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-400">
                  <span className="text-emerald-400 font-bold">user@vitaezy:~$</span>
                  <span>whoami</span>
                </div>
                <h1 className="font-heading text-2xl sm:text-4xl font-extrabold tracking-tight" style={{ color: primaryColor }}>
                  {candidateName}
                </h1>

                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-400 pt-2">
                  <span className="text-emerald-400 font-bold">user@vitaezy:~$</span>
                  <span>cat target_position.txt</span>
                </div>
                <h2 className="text-lg sm:text-xl font-semibold" style={{ color: secondaryColor }}>
                  &gt; {candidatePosition}
                </h2>

                {candidateBio && (
                  <div className="pt-2 text-xs sm:text-sm text-slate-300">
                    <span className="text-emerald-400 font-bold block mb-1">user@vitaezy:~$ cat bio.md</span>
                    <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800">
                      <FormattedDescription text={candidateBio} className="text-slate-300" />
                    </div>
                  </div>
                )}


                <div className="flex flex-wrap items-center gap-2 pt-3 text-xs">
                  <span className="px-2.5 py-1 rounded bg-slate-800 text-sky-300 border border-slate-700">
                    STATUS: Open for Engineering Roles
                  </span>
                  <span className="px-2.5 py-1 rounded bg-slate-800 text-purple-300 border border-slate-700">
                    ENVIRONMENT: Production Ready
                  </span>
                </div>
              </div>
            </header>

            {/* Terminal Body Content */}
            <main className={`${getInnerPadding()} space-y-8`}>
              {sortedSections.map((section) => (
                <SectionRenderer 
                  key={section.id} 
                  section={section} 
                  isDarkMode={true}
                  variant={getVariant(section.id, 'terminal')}
                  themeConfig={themeConfig}
                  deviceMode={deviceMode}
                />
              ))}
            </main>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. CORPORATE CLASSIC ARCHETYPE (ATS Business, Top Bar, Strict No Photo)   */}
      {/* ========================================================================= */}
      {isCorporateClassic && (
        <div className={`max-w-5xl mx-auto ${getOuterPadding()}`}>
          <div className={`${cardSurfaceClass} rounded-xl shadow-xl overflow-hidden border`}>
            {/* Top Accent Bar */}
            <div className="h-2 w-full" style={{ backgroundColor: primaryColor }} />

            {/* Traditional Executive Header */}
            <header className={`${getInnerPadding()} border-b border-inherit text-center bg-black/5 dark:bg-white/5`}>
              <div className="inline-block px-3 py-0.5 rounded-full text-[10px] font-mono tracking-widest uppercase text-primary bg-primary/10 border border-primary/20 mb-2.5">
                EXECUTIVE RESUME &amp; PORTFOLIO
              </div>
              <h1 className={`font-heading ${deviceMode === 'mobile' ? 'text-xl' : 'text-2xl sm:text-3xl lg:text-4xl'} font-extrabold uppercase ${deviceMode === 'mobile' ? 'tracking-wide' : 'tracking-wider'} mb-2 text-inherit`}>
                {candidateName}
              </h1>
              <h2 className="text-base sm:text-lg font-semibold tracking-tight" style={{ color: primaryColor }}>
                {candidatePosition}
              </h2>
              {candidateBio && (
                <div className="max-w-2xl mx-auto mt-3.5 text-xs sm:text-sm opacity-85 leading-relaxed italic">
                  <FormattedDescription text={candidateBio} />
                </div>
              )}
            </header>

            {/* Corporate Main Content */}
            <main className={`${getInnerPadding()} space-y-8`}>
              {sortedSections.map((section) => (
                <SectionRenderer 
                  key={section.id} 
                  section={section} 
                  variant={getVariant(section.id, 'corporate')}
                  themeConfig={themeConfig}
                  deviceMode={deviceMode}
                  isDarkMode={isDarkTheme}
                />
              ))}
            </main>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. EXECUTIVE BRIEF ARCHETYPE (Dedicated Sidebar 2-Column Layout)          */}
      {/* ========================================================================= */}
      {isExecutiveBrief && (
        <div className={`max-w-5xl mx-auto ${getOuterPadding()}`}>
          <div className={`${cardSurfaceClass} rounded-2xl shadow-xl overflow-hidden flex flex-col ${deviceMode !== 'mobile' ? 'md:flex-row' : ''} border`}>
            {/* Left Dedicated Sidebar */}
            <aside 
              className={`${deviceMode === 'mobile' ? 'w-full' : 'md:w-1/3'} ${getInnerPadding()} flex flex-col justify-between`}
              style={{
                backgroundColor: isDarkTheme ? '#020617' : '#0F172A',
                color: '#F8FAFC',
              }}
            >
              <div>
                {/* Photo ONLY if valid and allowed */}
                {shouldShowPhoto ? (
                  <div className="mb-6">
                    <img 
                      src={userAvatar!} 
                      alt={candidateName} 
                      className="w-28 h-28 rounded-2xl object-cover border-2 border-slate-700 shadow-md mx-auto" 
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center font-bold text-xl mb-6 mx-auto">
                    {candidateName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="text-center md:text-left mb-6">
                  <h1 className="font-heading text-2xl font-bold text-white mb-1">{candidateName}</h1>
                  <h2 className="text-sm font-semibold" style={{ color: primaryColor }}>{candidatePosition}</h2>
                  {candidateBio && (
                    <div className="text-xs text-slate-300 mt-3 leading-relaxed border-l-2 pl-2" style={{ borderColor: primaryColor }}>
                      <FormattedDescription text={candidateBio} />
                    </div>
                  )}

                </div>

                {/* Sidebar sections: Skills, Education, Certifications */}
                <div className="space-y-6 pt-4 border-t border-slate-800">
                  {sortedSections
                    .filter((s) => s.type === 'SKILL' || s.type === 'EDUCATION' || s.type === 'CERTIFICATION')
                    .map((section) => (
                      <SectionRenderer 
                        key={section.id} 
                        section={section} 
                        isDarkMode={true}
                        variant={getVariant(section.id, 'terminal')}
                        themeConfig={themeConfig}
                        deviceMode={deviceMode}
                        isSidebar={true}
                      />
                    ))}
                </div>
              </div>
            </aside>

            {/* Right Main Body: Experience & Projects */}
            <main className={`${deviceMode === 'mobile' ? 'w-full' : 'md:w-2/3'} ${getInnerPadding()} space-y-8 ${isDarkTheme ? 'bg-slate-900/60' : 'bg-white'}`}>
              {sortedSections
                .filter((s) => s.type !== 'SKILL' && s.type !== 'EDUCATION' && s.type !== 'CERTIFICATION')
                .map((section) => (
                  <SectionRenderer 
                    key={section.id} 
                    section={section} 
                    variant={getVariant(section.id, 'corporate')}
                    themeConfig={themeConfig}
                  deviceMode={deviceMode}
                    isDarkMode={isDarkTheme}
                  />
                ))}
              {sortedSections.filter((s) => s.type !== 'SKILL' && s.type !== 'EDUCATION' && s.type !== 'CERTIFICATION').length === 0 && (
                sortedSections.map((section) => (
                  <SectionRenderer 
                    key={section.id} 
                    section={section} 
                    variant={getVariant(section.id, 'corporate')} 
                    themeConfig={themeConfig}
                  deviceMode={deviceMode}
                    isDarkMode={isDarkTheme}
                  />
                ))
              )}
            </main>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. CREATIVE CANVAS & SHOWCASE ARCHETYPE (Bento / Pastel / Visual-First)   */}
      {/* ========================================================================= */}
      {(isCreativeCanvas || isPortfolioShowcase) && (
        <div className={`max-w-5xl mx-auto ${getOuterPadding()}`}>
          <div className={`${cardSurfaceClass} backdrop-blur-md rounded-3xl shadow-xl ${getInnerPadding()} border`}>
            {/* Creative Header */}
            <header className="mb-10 text-center pb-8 border-b border-inherit">
              {/* Show photo ONLY if CV actually has a photo */}
              {shouldShowPhoto && (
                <div className="mb-4 inline-block relative group">
                  <div 
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl p-1 shadow-md ring-4 ring-primary/10 transition-transform group-hover:scale-105 duration-300"
                    style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
                  >
                    <img 
                      src={userAvatar!} 
                      alt={candidateName} 
                      className="w-full h-full rounded-[22px] object-cover bg-white" 
                    />
                  </div>
                </div>
              )}

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-primary/10 text-primary border border-primary/20 mb-3 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span>Portfolio • {template.category || 'Professional'}</span>
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-2.5 tracking-tight text-inherit">
                {candidateName}
              </h1>
              <h2 className="text-base sm:text-lg font-semibold tracking-tight" style={{ color: secondaryColor }}>
                {candidatePosition}
              </h2>
              {candidateBio && (
                <div className="max-w-xl mx-auto mt-3.5 text-xs sm:text-sm opacity-80 leading-relaxed font-normal">
                  <FormattedDescription text={candidateBio} />
                </div>
              )}

            </header>

            {/* Creative Two-Column or Bento Grid */}
            {isTwoColumn ? (
              <div className={`flex flex-col ${deviceMode !== 'mobile' ? 'md:flex-row' : ''} ${deviceMode === 'mobile' ? 'gap-4' : 'gap-8'}`}>
                <div className={`${deviceMode === 'mobile' ? 'w-full' : 'md:w-1/3'} space-y-6`}>
                  {sortedSections
                    .filter((s) => s.type === 'SKILL' || s.type === 'EDUCATION' || s.type === 'CERTIFICATION')
                    .map((section) => (
                      <SectionRenderer 
                        key={section.id} 
                        section={section} 
                        variant={getVariant(section.id, 'creative')} 
                        themeConfig={themeConfig}
                        deviceMode={deviceMode}
                        isDarkMode={isDarkTheme}
                        isSidebar={true}
                      />
                    ))}
                </div>
                <div className={`${deviceMode === 'mobile' ? 'w-full' : 'md:w-2/3'} space-y-6`}>
                  {sortedSections
                    .filter((s) => s.type !== 'SKILL' && s.type !== 'EDUCATION' && s.type !== 'CERTIFICATION')
                    .map((section) => (
                      <SectionRenderer 
                        key={section.id} 
                        section={section} 
                        variant={getVariant(section.id, 'creative')} 
                        themeConfig={themeConfig}
                  deviceMode={deviceMode}
                        isDarkMode={isDarkTheme}
                      />
                    ))}
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {sortedSections.map((section) => (
                  <SectionRenderer 
                    key={section.id} 
                    section={section} 
                    variant={getVariant(section.id, 'creative')} 
                    themeConfig={themeConfig}
                  deviceMode={deviceMode}
                    isDarkMode={isDarkTheme}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. ACADEMIC & RESEARCH ARCHETYPE (Formal Citations, Serif, Double Border)  */}
      {/* ========================================================================= */}
      {isAcademic && (
        <div className={`max-w-4xl mx-auto ${getOuterPadding()} font-serif`}>
          <div className={`${cardSurfaceClass} rounded-xl shadow-lg ${getInnerPadding()} border-2`}>
            <header className="text-center pb-8 border-b-2 border-inherit mb-8">
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 shadow-xs"
                style={{ backgroundColor: primaryColor, color: '#ffffff' }}
              >
                <GraduationCap size={22} />
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-wide mb-1">
                {candidateName}
              </h1>
              <h2 className="text-base sm:text-lg font-medium italic" style={{ color: primaryColor }}>
                {candidatePosition}
              </h2>
              {candidateBio && (
                <div className="max-w-2xl mx-auto mt-3 text-sm opacity-85 leading-relaxed font-serif">
                  <FormattedDescription text={candidateBio} />
                </div>
              )}
            </header>

            <main className="space-y-8">
              {sortedSections.map((section) => (
                <SectionRenderer 
                  key={section.id} 
                  section={section} 
                  variant={getVariant(section.id, 'academic')} 
                  themeConfig={themeConfig}
                  deviceMode={deviceMode}
                  isDarkMode={isDarkTheme}
                />
              ))}
            </main>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. MINIMALIST PRO ARCHETYPE (Default Modern Clean Studio with Left Border) */}
      {/* ========================================================================= */}
      {isMinimalistPro && (
        <div className={`max-w-5xl mx-auto ${getOuterPadding()}`}>
          <div className={`${cardSurfaceClass} rounded-2xl shadow-xl ${getInnerPadding()} border`}>
            {/* Minimalist Studio Header */}
            <header className="mb-10 pb-6 border-b border-inherit flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="border-l-4 pl-4 sm:pl-5 space-y-1" style={{ borderColor: primaryColor }}>
                <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight">
                  {candidateName}
                </h1>
                <h2 className="text-base sm:text-lg font-semibold" style={{ color: primaryColor }}>
                  {candidatePosition}
                </h2>
                {candidateBio && (
                  <div className="mt-2 text-sm opacity-80 leading-relaxed max-w-2xl">
                    <FormattedDescription text={candidateBio} />
                  </div>
                )}
              </div>


              {/* Show photo ONLY if allowed and exists */}
              {shouldShowPhoto && (
                <div className="shrink-0 self-start sm:self-center">
                  <img 
                    src={userAvatar!} 
                    alt={candidateName} 
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-gray-200 shadow-sm" 
                  />
                </div>
              )}
            </header>

            {/* Minimalist Sections */}
            <main className="space-y-8">
              {sortedSections.map((section) => (
                <SectionRenderer 
                  key={section.id} 
                  section={section} 
                  variant={getVariant(section.id, 'default')} 
                  themeConfig={themeConfig}
                  deviceMode={deviceMode}
                  isDarkMode={isDarkTheme}
                />
              ))}
            </main>
          </div>
        </div>
      )}
    </div>
  );
};

