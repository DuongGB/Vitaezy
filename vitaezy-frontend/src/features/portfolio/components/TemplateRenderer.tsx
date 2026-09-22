import React from 'react';
import { Section, Template, ThemeConfig } from '@/types';
import { SectionRenderer } from './SectionRenderer';

interface TemplateRendererProps {
  sections: Section[];
  template: Template;
  themeConfig: ThemeConfig;
  userName?: string;
  userAvatar?: string | null;
  cvTitle?: string;
}

export const TemplateRenderer: React.FC<TemplateRendererProps> = ({
  sections,
  template,
  themeConfig,
  userName,
  userAvatar,
  cvTitle,
}) => {
  // Convert font size to CSS class
  const getFontSizeClass = (size: string) => {
    switch (size) {
      case 'small': return 'text-sm';
      case 'large': return 'text-lg';
      case 'medium':
      default: return 'text-base';
    }
  };

  const cssVariables = {
    '--theme-primary': themeConfig.primaryColor,
    '--theme-secondary': themeConfig.secondaryColor,
    '--theme-bg': themeConfig.backgroundColor,
    '--theme-text': themeConfig.textColor,
    '--theme-font': themeConfig.fontFamily,
    '--theme-font-heading': themeConfig.headingFontFamily,
  } as React.CSSProperties;

  const sortedSections = [...sections].sort((a, b) => a.orderIndex - b.orderIndex);

  const isTwoColumn = template.layoutConfig?.type === 'two-column' || template.layoutConfig?.layout === 'two-column';
  const isDarkMode = Boolean(template.layoutConfig?.darkMode);

  const effectiveBg = themeConfig.backgroundColor || (isDarkMode ? '#0f172a' : '#ffffff');
  const effectiveText = themeConfig.textColor || (isDarkMode ? '#f8fafc' : '#111827');

  return (
    <div 
      className={`min-h-screen ${getFontSizeClass(themeConfig.fontSize)}`}
      style={{
        ...cssVariables,
        backgroundColor: 'var(--theme-bg)',
        color: 'var(--theme-text)',
        fontFamily: 'var(--theme-font)',
      }}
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

      <div 
        className="max-w-5xl mx-auto p-6 md:p-10 shadow-xl rounded-2xl my-4 md:my-8 theme-container transition-all"
        style={{
          backgroundColor: effectiveBg,
          color: effectiveText,
          border: isDarkMode ? '1px solid #1e293b' : '1px solid #eaeaea',
        }}
      >
        {/* Header */}
        <header className="mb-10 text-center pb-8 border-b border-gray-200/40">
          {userAvatar && (
            <img src={userAvatar} alt={userName} className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-primary shadow-sm" />
          )}
          {userName && <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2 tracking-tight">{userName}</h1>}
          {cvTitle && <h2 className="text-xl text-primary font-medium">{cvTitle}</h2>}
        </header>

        {/* Content */}
        {isTwoColumn ? (
          <div className="flex flex-col md:flex-row gap-8">
            <div className="md:w-1/3 space-y-6">
              {sortedSections
                .filter(s => s.type === 'SKILL' || s.type === 'EDUCATION' || s.type === 'CERTIFICATION')
                .map(section => (
                  <SectionRenderer key={section.id} section={section} />
                ))}
              {/* Fallback if no specific sidebar types */}
              {sortedSections.filter(s => s.type === 'SKILL' || s.type === 'EDUCATION' || s.type === 'CERTIFICATION').length === 0 && (
                sortedSections.filter((_, i) => i % 2 === 0).map(section => (
                  <SectionRenderer key={section.id} section={section} />
                ))
              )}
            </div>
            <div className="md:w-2/3 space-y-6">
              {sortedSections
                .filter(s => s.type !== 'SKILL' && s.type !== 'EDUCATION' && s.type !== 'CERTIFICATION')
                .map(section => (
                  <SectionRenderer key={section.id} section={section} />
                ))}
              {/* Fallback if all were in sidebar */}
              {sortedSections.filter(s => s.type !== 'SKILL' && s.type !== 'EDUCATION' && s.type !== 'CERTIFICATION').length === 0 && (
                sortedSections.filter((_, i) => i % 2 !== 0).map(section => (
                  <SectionRenderer key={section.id} section={section} />
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {sortedSections.map(section => (
              <SectionRenderer key={section.id} section={section} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
