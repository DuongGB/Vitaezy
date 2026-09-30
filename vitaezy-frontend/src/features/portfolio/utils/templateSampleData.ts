import { Template, Section, ThemeConfig, TemplateCategory } from '@/types';
import { getIndustryPreset, ProfessionType } from '@/features/cv/utils/industryPresets';

export interface TemplateSampleResult {
  sections: Section[];
  themeConfig: ThemeConfig;
  userName: string;
  userAvatar: string | null;
  cvTitle: string;
  targetPosition: string;
  lang: 'vi' | 'en';
}

/**
 * Maps a Template into rich, realistic mock data and tailored theme styling
 * based on its archetype category, layout configurations, and selected language (VI or EN).
 */
export const getTemplateSampleData = (
  template: Template,
  lang: 'vi' | 'en' = 'vi'
): TemplateSampleResult => {
  const categoryKey: ProfessionType = (template.category as ProfessionType) || 'TECH';
  const preset = getIndustryPreset(categoryKey, lang);

  // Convert preset sections to Section[]
  const sections: Section[] = preset.sections.map((sec, idx) => ({
    id: `sample-section-${lang}-${idx}`,
    type: sec.type,
    title: sec.title,
    content: sec.content,
    orderIndex: sec.orderIndex ?? idx,
    visible: true,
  }));

  const isDarkMode = Boolean(template.layoutConfig?.darkMode);

  // Curated color palettes per archetype
  const colorMap: Record<TemplateCategory, { primary: string; secondary: string; font: string; headingFont: string }> = {
    TECH: {
      primary: '#2563eb', // Blue-600
      secondary: '#06b6d4', // Cyan-500
      font: "'Inter', sans-serif",
      headingFont: "'Inter', sans-serif",
    },
    CREATIVE: {
      primary: '#db2777', // Pink-600
      secondary: '#7c3aed', // Violet-600
      font: "'Plus Jakarta Sans', sans-serif",
      headingFont: "'Playfair Display', serif",
    },
    BUSINESS: {
      primary: '#0f766e', // Teal-700
      secondary: '#0284c7', // Sky-600
      font: "'Inter', sans-serif",
      headingFont: "'Merriweather', serif",
    },
    ACADEMIC: {
      primary: '#4338ca', // Indigo-700
      secondary: '#b45309', // Amber-700
      font: "'Lora', serif",
      headingFont: "'Lora', serif",
    },
  };

  const currentTheme = colorMap[template.category] || colorMap.TECH;

  const themeConfig: ThemeConfig = {
    primaryColor: isDarkMode ? '#38bdf8' : currentTheme.primary,
    secondaryColor: isDarkMode ? '#818cf8' : currentTheme.secondary,
    backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
    textColor: isDarkMode ? '#f8fafc' : '#111827',
    fontFamily: currentTheme.font,
    headingFontFamily: isDarkMode ? "'Space Grotesk', sans-serif" : currentTheme.headingFont,
    fontSize: 'medium',
  };

  // Archetype representative avatar photos
  const avatarMap: Record<TemplateCategory, string> = {
    TECH: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&auto=format&fit=crop&q=80',
    CREATIVE: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=240&auto=format&fit=crop&q=80',
    BUSINESS: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80',
    ACADEMIC: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&auto=format&fit=crop&q=80',
  };

  return {
    sections,
    themeConfig,
    userName: preset.personalInfo.fullName,
    userAvatar: avatarMap[template.category] || avatarMap.TECH,
    cvTitle: preset.title,
    targetPosition: preset.targetPosition,
    lang,
  };
};
