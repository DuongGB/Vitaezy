import React from 'react';
import { Section, Template, ThemeConfig } from '@/types';
import { SectionRenderer } from './SectionRenderer';
import { isColorDark } from '../utils/themeUtils';
import { PortfolioNavbar } from './web/PortfolioNavbar';
import { PortfolioHero, PortfolioArchetype } from './web/PortfolioHero';
import { PortfolioProjects } from './web/PortfolioProjects';
import { PortfolioExperience } from './web/PortfolioExperience';
import { PortfolioSkills } from './web/PortfolioSkills';
import { PortfolioEducation } from './web/PortfolioEducation';
import { PortfolioFooter } from './web/PortfolioFooter';
import { PortfolioEditorProvider } from '../context/PortfolioEditorContext';

interface TemplateRendererProps {
  sections: Section[];
  template: Template;
  themeConfig: ThemeConfig;
  userName?: string;
  userAvatar?: string | null;
  cvTitle?: string;
  targetPosition?: string;
  deviceMode?: 'desktop' | 'tablet' | 'mobile';
  isEditable?: boolean;
  onUpdateCustomText?: (key: string, value: string) => void;
}

const TemplateRendererComponent: React.FC<TemplateRendererProps> = ({
  sections,
  template,
  themeConfig,
  userName,
  userAvatar,
  cvTitle,
  targetPosition,
  deviceMode = 'desktop',
  isEditable = false,
  onUpdateCustomText,
}) => {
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

  const archetype: PortfolioArchetype = isDeveloperDark
    ? 'developer-dark'
    : isCreativeCanvas
    ? 'creative-canvas'
    : isExecutiveBrief
    ? 'executive-brief'
    : isPortfolioShowcase
    ? 'portfolio-showcase'
    : isCorporateClassic
    ? 'corporate-classic'
    : 'minimalist-pro';

  // 3. Effective Candidate Identity
  const isEn = themeConfig.templateLang === 'en';
  const defaultName = isEn ? 'Vitaezy Candidate' : 'Ứng viên Vitaezy';
  const defaultPosition = isEn ? 'Professional Specialist' : 'Chuyên gia chuyên môn';

  const candidateName = (themeConfig.customName && themeConfig.customName.trim() !== '')
    ? themeConfig.customName
    : (userName && userName.trim() !== '' ? userName : defaultName);

  const candidatePosition = (themeConfig.customPosition && themeConfig.customPosition.trim() !== '')
    ? themeConfig.customPosition
    : (targetPosition || cvTitle || defaultPosition);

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

  // Color Resolution
  const primaryColor = themeConfig.primaryColor || (isDeveloperDark ? '#38BDF8' : isCorporateClassic ? '#0f766e' : '#2563eb');
  const secondaryColor = themeConfig.secondaryColor || (isDeveloperDark ? '#818CF8' : '#06b6d4');
  const defaultBg = isDeveloperDark ? '#080C14' : isCorporateClassic ? '#F8F9FA' : isAcademic ? '#FCFBF7' : '#FFFFFF';
  const effectiveBg = themeConfig.backgroundColor || defaultBg;
  const isDarkTheme = isColorDark(effectiveBg);
  const defaultText = isDarkTheme ? '#F1F5F9' : '#0F172A';
  const effectiveText = themeConfig.textColor || defaultText;

  // Typography Resolution
  const defaultFontFamily = isDeveloperDark 
    ? "'Plus Jakarta Sans', 'Geist', monospace" 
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

  // Categorize sections
  const projectSection = sortedSections.find((s) => s.type === 'PROJECT');
  const experienceSection = sortedSections.find((s) => s.type === 'EXPERIENCE');
  const skillSection = sortedSections.find((s) => s.type === 'SKILL');
  const educationSection = sortedSections.find((s) => s.type === 'EDUCATION');
  const certificationSection = sortedSections.find((s) => s.type === 'CERTIFICATION');

  const otherSections = sortedSections.filter(
    (s) => !['PROJECT', 'EXPERIENCE', 'SKILL', 'EDUCATION', 'CERTIFICATION'].includes(s.type)
  );

  // In Portfolio Showcase archetype, prioritize Projects first right below Hero
  const showProjectsFirst = isPortfolioShowcase || Boolean(
    projectSection && experienceSection && (
      (themeConfig.sectionOrder?.indexOf(projectSection.id) ?? 99) <
      (themeConfig.sectionOrder?.indexOf(experienceSection.id) ?? 99)
    )
  );

  const responsivePreviewClass = deviceMode === 'mobile' 
    ? 'portfolio-mobile-preview' 
    : deviceMode === 'tablet' 
    ? 'portfolio-tablet-preview' 
    : '';

  return (
    <PortfolioEditorProvider
      lang={themeConfig.templateLang || 'vi'}
      isEditable={isEditable}
      isDarkMode={isDarkTheme}
      customTexts={themeConfig.customTexts || {}}
      onUpdateCustomText={onUpdateCustomText}
    >
      <div 
        className={`portfolio-root min-h-screen transition-colors scroll-smooth ${fontSizeModifier} ${responsivePreviewClass}`}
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
        .portfolio-root.font-size-small { font-size: 0.875rem; }
        .portfolio-root.font-size-medium { font-size: 0.9375rem; }
        .portfolio-root.font-size-large { font-size: 1.0625rem; }

        .text-primary { color: var(--theme-primary) !important; }
        .bg-primary { background-color: var(--theme-primary) !important; }
        .border-primary { border-color: var(--theme-primary) !important; }
        .text-secondary { color: var(--theme-secondary) !important; }
        .bg-secondary { background-color: var(--theme-secondary) !important; }

        /* Scoped overrides for simulated mobile workbench frame */
        .portfolio-root.portfolio-mobile-preview {
          max-width: 100% !important;
          overflow-x: hidden !important;
        }
        .portfolio-root.portfolio-mobile-preview .grid {
          grid-template-columns: minmax(0, 1fr) !important;
        }
        .portfolio-root.portfolio-mobile-preview [class*="col-span-"] {
          grid-column: span 1 / span 1 !important;
        }
      `}</style>

      {/* 1. STICKY FROSTED WEB NAVBAR */}
      <PortfolioNavbar
        candidateName={candidateName}
        candidatePosition={candidatePosition}
        userAvatar={shouldShowPhoto ? userAvatar : null}
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
        isDarkMode={isDarkTheme}
        hasProjects={Boolean(projectSection && (projectSection.content as any)?.items?.length > 0)}
        hasExperience={Boolean(experienceSection && (experienceSection.content as any)?.items?.length > 0)}
        hasSkills={Boolean(skillSection && (skillSection.content as any)?.items?.length > 0)}
        hasEducation={Boolean(educationSection || certificationSection)}
        deviceMode={deviceMode}
      />

      {/* 2. DYNAMIC FULL-BLEED HERO BANNER */}
      <PortfolioHero
        archetype={archetype}
        candidateName={candidateName}
        candidatePosition={candidatePosition}
        candidateBio={candidateBio}
        userAvatar={shouldShowPhoto ? userAvatar : null}
        primaryColor={primaryColor}
        secondaryColor={secondaryColor}
        isDarkMode={isDarkTheme}
        deviceMode={deviceMode}
      />

      {/* 3. MAIN WEB SECTIONS */}
      <main className="w-full">
        {showProjectsFirst ? (
          <>
            {/* Projects First */}
            {projectSection && (
              <PortfolioProjects
                section={projectSection}
                archetype={archetype}
                primaryColor={primaryColor}
                isDarkMode={isDarkTheme}
                deviceMode={deviceMode}
              />
            )}

            {/* Experience */}
            {experienceSection && (
              <PortfolioExperience
                section={experienceSection}
                archetype={archetype}
                primaryColor={primaryColor}
                isDarkMode={isDarkTheme}
              />
            )}
          </>
        ) : (
          <>
            {/* Experience First */}
            {experienceSection && (
              <PortfolioExperience
                section={experienceSection}
                archetype={archetype}
                primaryColor={primaryColor}
                isDarkMode={isDarkTheme}
              />
            )}

            {/* Projects */}
            {projectSection && (
              <PortfolioProjects
                section={projectSection}
                archetype={archetype}
                primaryColor={primaryColor}
                isDarkMode={isDarkTheme}
                deviceMode={deviceMode}
              />
            )}
          </>
        )}

        {/* 4. SKILLS BENTO MATRIX */}
        {skillSection && (
          <PortfolioSkills
            section={skillSection}
            archetype={archetype}
            primaryColor={primaryColor}
            isDarkMode={isDarkTheme}
            deviceMode={deviceMode}
          />
        )}

        {/* 5. EDUCATION & CERTIFICATIONS */}
        {(educationSection || certificationSection) && (
          <PortfolioEducation
            educationSection={educationSection}
            certificationSection={certificationSection}
            primaryColor={primaryColor}
            isDarkMode={isDarkTheme}
            deviceMode={deviceMode}
          />
        )}

        {/* 6. OTHER CUSTOM SECTIONS (IF ANY) */}
        {otherSections.map((sec) => (
          <section key={sec.id} className="py-16 border-b border-inherit">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-2xl font-bold mb-6 font-heading">{sec.title}</h2>
              <SectionRenderer
                section={sec}
                isDarkMode={isDarkTheme}
                themeConfig={themeConfig}
                deviceMode={deviceMode}
              />
            </div>
          </section>
        ))}
      </main>

      {/* 7. HIGH-IMPACT WEB FOOTER */}
      <PortfolioFooter
        candidateName={candidateName}
        candidateEmail={themeConfig.customEmail || themeConfig.customTexts?.['contact_email']}
        primaryColor={primaryColor}
        isDarkMode={isDarkTheme}
      />
    </div>
    </PortfolioEditorProvider>
  );
};

export const TemplateRenderer = React.memo(TemplateRendererComponent);
export default TemplateRenderer;

