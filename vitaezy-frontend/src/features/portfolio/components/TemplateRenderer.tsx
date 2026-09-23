import React from 'react';
import { Section, Template, ThemeConfig } from '@/types';
import { SectionRenderer } from './SectionRenderer';
import { Sparkles, Briefcase, GraduationCap, Terminal } from 'lucide-react';

interface TemplateRendererProps {
  sections: Section[];
  template: Template;
  themeConfig: ThemeConfig;
  userName?: string;
  userAvatar?: string | null;
  cvTitle?: string;
  targetPosition?: string;
}

export const TemplateRenderer: React.FC<TemplateRendererProps> = ({
  sections,
  template,
  themeConfig,
  userName,
  userAvatar,
  cvTitle,
  targetPosition,
}) => {
  // 1. Strict Avatar Validation:
  // ONLY show photo if BOTH conditions are met:
  // a) Template configuration allows photos (showPhoto !== false)
  // b) The CV actually contains a non-empty photo/avatar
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

  // Effective candidate display identity
  const candidateName = userName && userName.trim() !== '' ? userName : 'Ứng viên Vitaezy';
  const candidatePosition = targetPosition || cvTitle || 'Chuyên gia chuyên môn';

  // Section filtering & sorting with Portfolio themeConfig overrides
  const sortedSections = React.useMemo(() => {
    const visibleSections = sections.filter((s) => {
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
  }, [sections, themeConfig.sectionOrder, themeConfig.sectionVisibility]);

  const getVariant = (sectionId: string, defaultVariant: any) => {
    return themeConfig.sectionVariants?.[sectionId] || defaultVariant;
  };

  // Font size mapping
  const getFontSizeClass = (size: string) => {
    switch (size) {
      case 'small': return 'text-sm';
      case 'large': return 'text-lg';
      case 'medium':
      default: return 'text-base';
    }
  };

  const cssVariables = {
    '--theme-primary': themeConfig.primaryColor || (isDeveloperDark ? '#38BDF8' : isCorporateClassic ? '#0f766e' : '#2563eb'),
    '--theme-secondary': themeConfig.secondaryColor || (isDeveloperDark ? '#818CF8' : '#06b6d4'),
    '--theme-bg': themeConfig.backgroundColor,
    '--theme-text': themeConfig.textColor,
    '--theme-font': isDeveloperDark ? "'Fira Code', monospace" : isAcademic ? "'Merriweather', serif" : themeConfig.fontFamily,
    '--theme-font-heading': isAcademic ? "'Merriweather', serif" : themeConfig.headingFontFamily,
  } as React.CSSProperties;

  return (
    <div 
      className={`min-h-screen transition-colors ${getFontSizeClass(themeConfig.fontSize)} ${
        isDeveloperDark ? 'bg-[#0B0F19] text-slate-100' :
        isCorporateClassic ? 'bg-[#F8F9FA] text-gray-900' :
        isCreativeCanvas ? 'bg-gradient-to-br from-[#FFF5F7] via-[#FAF5FF] to-[#F0FDF4] text-gray-900' :
        isAcademic ? 'bg-[#FCFBF7] text-gray-900 font-serif' :
        'bg-[#F8FAFC] text-gray-900'
      }`}
      style={cssVariables}
    >
      <style>{`
        .theme-container {
          --tw-text-opacity: 1;
        }
        .text-primary { color: var(--theme-primary); }
        .bg-primary { background-color: var(--theme-primary); }
        .border-primary { border-color: var(--theme-primary); }
        .text-secondary { color: var(--theme-secondary); }
        .bg-secondary { background-color: var(--theme-secondary); }
        .font-heading { font-family: var(--theme-font-heading); }
      `}</style>

      {/* ========================================================================= */}
      {/* 1. DEVELOPER DARK ARCHETYPE (Terminal Window, Dark Mode, No Photo)        */}
      {/* ========================================================================= */}
      {isDeveloperDark && (
        <div className="max-w-5xl mx-auto p-4 sm:p-8 my-4 sm:my-8">
          <div className="bg-[#0F172A] rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-mono">
            {/* MacOS Terminal Window Top Bar */}
            <div className="bg-[#1E293B] px-4 py-3 border-b border-slate-800 flex items-center justify-between select-none">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#EF4444] inline-block shadow-xs" />
                <span className="w-3 h-3 rounded-full bg-[#F59E0B] inline-block shadow-xs" />
                <span className="w-3 h-3 rounded-full bg-[#10B981] inline-block shadow-xs" />
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Terminal size={13} className="text-sky-400" />
                <span>dev.vitaezy.io ~ {candidateName.toLowerCase().replace(/\s+/g, '-')} (bash)</span>
              </div>
              <div className="text-[11px] text-cyan-400 font-bold px-2 py-0.5 rounded bg-sky-950/60 border border-sky-800/60 hidden sm:block">
                [TECH / TERMINAL]
              </div>
            </div>

            {/* Terminal CLI Header Body */}
            <header className="p-6 sm:p-8 border-b border-slate-800 bg-[#0B0F19]/60">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-400">
                  <span className="text-emerald-400 font-bold">user@vitaezy:~$</span>
                  <span>whoami</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-sky-400 tracking-tight">
                  {candidateName}
                </h1>

                <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-400 pt-2">
                  <span className="text-emerald-400 font-bold">user@vitaezy:~$</span>
                  <span>cat target_position.txt</span>
                </div>
                <h2 className="text-lg sm:text-xl font-semibold text-emerald-300">
                  &gt; {candidatePosition}
                </h2>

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
            <main className="p-6 sm:p-8 space-y-8">
              {sortedSections.map((section) => (
                <SectionRenderer 
                  key={section.id} 
                  section={section} 
                  isDarkMode={true}
                  variant={getVariant(section.id, 'terminal')}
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
        <div className="max-w-5xl mx-auto p-4 sm:p-8 my-4 sm:my-8 font-sans">
          <div className="bg-white rounded-xl shadow-xl border border-gray-200/80 overflow-hidden">
            {/* Top Teal Accent Bar */}
            <div className="h-2 w-full bg-teal-700" />

            {/* Traditional Executive Header */}
            <header className="p-6 sm:p-10 border-b border-gray-200 text-center bg-gray-50/40">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-teal-50 text-teal-800 border border-teal-200 mb-3">
                <Briefcase size={12} /> Executive Profile (ATS Compliant)
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-gray-950 uppercase tracking-wider mb-2">
                {candidateName}
              </h1>
              <h2 className="text-lg sm:text-xl font-semibold text-teal-800">
                {candidatePosition}
              </h2>
            </header>

            {/* Corporate Main Content */}
            <main className="p-6 sm:p-10 space-y-8">
              {sortedSections.map((section) => (
                <SectionRenderer 
                  key={section.id} 
                  section={section} 
                  variant={getVariant(section.id, 'corporate')}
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
        <div className="max-w-5xl mx-auto p-4 sm:p-8 my-4 sm:my-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200/90 overflow-hidden flex flex-col md:flex-row">
            {/* Left Dedicated Sidebar */}
            <aside className="md:w-1/3 bg-slate-900 text-slate-100 p-6 sm:p-8 flex flex-col justify-between">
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

                <div className="text-center md:text-left mb-8">
                  <h1 className="text-2xl font-bold text-white mb-1">{candidateName}</h1>
                  <h2 className="text-sm font-semibold text-sky-400">{candidatePosition}</h2>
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
                      />
                    ))}
                </div>
              </div>

              <div className="text-[11px] text-slate-500 pt-6 border-t border-slate-800 font-mono mt-8">
                Executive Profile Portfolio
              </div>
            </aside>

            {/* Right Main Body: Experience & Projects */}
            <main className="md:w-2/3 p-6 sm:p-8 space-y-8 bg-white">
              {sortedSections
                .filter((s) => s.type !== 'SKILL' && s.type !== 'EDUCATION' && s.type !== 'CERTIFICATION')
                .map((section) => (
                  <SectionRenderer 
                    key={section.id} 
                    section={section} 
                    variant={getVariant(section.id, 'corporate')}
                  />
                ))}
              {sortedSections.filter((s) => s.type !== 'SKILL' && s.type !== 'EDUCATION' && s.type !== 'CERTIFICATION').length === 0 && (
                sortedSections.map((section) => (
                  <SectionRenderer key={section.id} section={section} variant={getVariant(section.id, 'corporate')} />
                ))
              )}
            </main>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. CREATIVE CANVAS & SHOWCASE ARCHETYPE (Bento / Pastel / Visual-First)   */}
      {(isCreativeCanvas || isPortfolioShowcase) && (
        <div className="max-w-5xl mx-auto p-4 sm:p-8 my-4 sm:my-8">
          <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-xl border border-pink-100 p-6 sm:p-10">
            {/* Creative Header */}
            <header className="mb-10 text-center pb-8 border-b border-pink-100/60">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-pink-50 text-pink-700 border border-pink-200 mb-4 shadow-2xs">
                <Sparkles size={13} className="text-pink-600" /> Creative Portfolio
              </div>

              {/* Show photo ONLY if CV actually has a photo */}
              {shouldShowPhoto && (
                <div className="mb-4 inline-block relative group">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl p-1 bg-gradient-to-tr from-pink-500 via-purple-500 to-indigo-500 shadow-md">
                    <img 
                      src={userAvatar!} 
                      alt={candidateName} 
                      className="w-full h-full rounded-[22px] object-cover bg-white" 
                    />
                  </div>
                </div>
              )}

              <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-gray-950 mb-2 tracking-tight">
                {candidateName}
              </h1>
              <h2 className="text-lg sm:text-xl text-purple-700 font-semibold">
                {candidatePosition}
              </h2>
            </header>

            {/* Creative Two-Column or Bento Grid */}
            {isTwoColumn ? (
              <div className="flex flex-col md:flex-row gap-8">
                <div className="md:w-1/3 space-y-6">
                  {sortedSections
                    .filter((s) => s.type === 'SKILL' || s.type === 'EDUCATION' || s.type === 'CERTIFICATION')
                    .map((section) => (
                      <SectionRenderer key={section.id} section={section} variant={getVariant(section.id, 'creative')} />
                    ))}
                </div>
                <div className="md:w-2/3 space-y-6">
                  {sortedSections
                    .filter((s) => s.type !== 'SKILL' && s.type !== 'EDUCATION' && s.type !== 'CERTIFICATION')
                    .map((section) => (
                      <SectionRenderer key={section.id} section={section} variant={getVariant(section.id, 'creative')} />
                    ))}
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {sortedSections.map((section) => (
                  <SectionRenderer key={section.id} section={section} variant={getVariant(section.id, 'creative')} />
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
        <div className="max-w-4xl mx-auto p-4 sm:p-8 my-4 sm:my-8 font-serif">
          <div className="bg-[#FCFBF7] rounded-xl shadow-lg border border-amber-950/15 p-6 sm:p-12">
            <header className="text-center pb-8 border-b-2 border-indigo-950/20 mb-8">
              <div className="w-12 h-12 rounded-full bg-indigo-950 text-amber-200 flex items-center justify-center mx-auto mb-3 shadow-xs">
                <GraduationCap size={22} />
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-indigo-950 tracking-wide mb-1">
                {candidateName}
              </h1>
              <h2 className="text-base sm:text-lg text-amber-900 font-medium italic">
                {candidatePosition}
              </h2>
            </header>

            <main className="space-y-8">
              {sortedSections.map((section) => (
                <SectionRenderer key={section.id} section={section} variant={getVariant(section.id, 'academic')} />
              ))}
            </main>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. MINIMALIST PRO ARCHETYPE (Default Modern Clean Studio with Left Border) */}
      {/* ========================================================================= */}
      {isMinimalistPro && (
        <div className="max-w-5xl mx-auto p-4 sm:p-8 my-4 sm:my-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-10">
            {/* Minimalist Studio Header */}
            <header className="mb-10 pb-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="border-l-4 border-primary pl-4 sm:pl-5 space-y-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400 block">
                  Curated Portfolio
                </span>
                <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
                  {candidateName}
                </h1>
                <h2 className="text-base sm:text-lg text-primary font-semibold">
                  {candidatePosition}
                </h2>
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
                <SectionRenderer key={section.id} section={section} variant={getVariant(section.id, 'default')} />
              ))}
            </main>
          </div>
        </div>
      )}
    </div>
  );
};
