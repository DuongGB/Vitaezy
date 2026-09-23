import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SectionType } from '../../../types';
import { ProfessionType, INDUSTRY_PRESETS, PresetSection } from '../utils/industryPresets';
import { translateCvData } from '../utils/cvContentTranslator';

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  avatarUrl?: string;
  website?: string;
  github?: string;
  linkedin?: string;
}

export type WordFont = 'serif' | 'sans' | 'mono';
export type WordFontSize = '10pt' | '11pt' | '12pt';
export type WordMargins = 'normal' | 'narrow' | 'wide';
export type WordLayout = 'single' | 'two-column';
export type WordAlign = 'left' | 'center' | 'justify';
export type WordBorderStyle = 'solid' | 'double' | 'dashed' | 'dotted' | 'none';
export type WordSectionSpacing = 'compact' | 'normal' | 'relaxed';

export interface ThemeConfig {
  fontFamily: string;
  primaryColor: string;
  layoutStyle: 'modern' | 'classic' | 'minimal' | 'sidebar';
}

export interface GuestCvState {
  profession: ProfessionType;
  title: string;
  targetPosition: string;
  personalInfo: PersonalInfo;
  sections: PresetSection[];
  themeConfig: ThemeConfig;
  activeView: 'preview' | 'edit';
  
  // Word Document Layout & Formatting Settings
  docFont: WordFont;
  docFontSize: WordFontSize;
  docMargins: WordMargins;
  docMarginTop: number; // in px (default 84px ~ 2.2cm)
  docMarginBottom: number; // in px (default 84px ~ 2.2cm)
  docLayout: WordLayout;
  docAlign: WordAlign;
  docLineHeight: string;
  sectionSpacing: WordSectionSpacing;
  zoomLevel: number;
  showRuler: boolean;
  hiddenSections: Record<number, boolean>;
  headerBorderStyle: WordBorderStyle;
  headerBorderColor: string;

  // Actions
  setProfession: (profession: ProfessionType) => void;
  updateTitle: (title: string) => void;
  updateTargetPosition: (target: string) => void;
  updatePersonalInfo: (info: Partial<PersonalInfo>) => void;
  addSection: (type: SectionType, title: string, content?: Record<string, any>) => void;
  updateSection: (index: number, patch: Partial<PresetSection>) => void;
  deleteSection: (index: number) => void;
  moveSection: (fromIndex: number, toIndex: number) => void;
  reorderSections: (newSections: PresetSection[]) => void;
  importDraftSections: (drafts: any[], replace?: boolean) => void;
  updateThemeConfig: (config: Partial<ThemeConfig>) => void;
  setActiveView: (view: 'preview' | 'edit') => void;
  resetToPreset: (profession?: ProfessionType) => void;
  translateCvToLanguage: (targetLang: 'vi' | 'en') => void;

  // Word Formatter Actions
  setDocFont: (font: WordFont) => void;
  setDocFontSize: (size: WordFontSize) => void;
  setDocMargins: (margins: WordMargins) => void;
  setDocMarginTop: (top: number) => void;
  setDocMarginBottom: (bottom: number) => void;
  setDocLayout: (layout: WordLayout) => void;
  setDocAlign: (align: WordAlign) => void;
  setDocLineHeight: (lh: string) => void;
  setSectionSpacing: (spacing: WordSectionSpacing) => void;
  setZoomLevel: (zoom: number) => void;
  setShowRuler: (show: boolean) => void;
  toggleSectionVisibility: (index: number) => void;
  setHeaderBorderStyle: (style: WordBorderStyle) => void;
  setHeaderBorderColor: (color: string) => void;
}

const getDefaultPreset = (type: ProfessionType = 'TECH') => {
  const preset = INDUSTRY_PRESETS[type];
  const themeMap: Record<ProfessionType, ThemeConfig> = {
    TECH: { fontFamily: 'font-sans', primaryColor: '#111111', layoutStyle: 'modern' },
    CREATIVE: { fontFamily: 'font-serif', primaryColor: '#111111', layoutStyle: 'minimal' },
    BUSINESS: { fontFamily: 'font-sans', primaryColor: '#111111', layoutStyle: 'classic' },
    ACADEMIC: { fontFamily: 'font-serif', primaryColor: '#111111', layoutStyle: 'classic' },
  };

  const fontMap: Record<ProfessionType, WordFont> = {
    TECH: 'sans',
    CREATIVE: 'serif',
    BUSINESS: 'sans',
    ACADEMIC: 'serif',
  };

  return {
    profession: type,
    title: preset.title,
    targetPosition: preset.targetPosition,
    personalInfo: preset.personalInfo,
    sections: JSON.parse(JSON.stringify(preset.sections)),
    themeConfig: themeMap[type],
    activeView: 'edit' as const,
    docFont: fontMap[type],
    docFontSize: '11pt' as WordFontSize,
    docMargins: 'normal' as WordMargins,
    docMarginTop: 84,
    docMarginBottom: 84,
    docLayout: 'single' as WordLayout,
    docAlign: 'left' as WordAlign,
    docLineHeight: '1.5',
    sectionSpacing: 'normal' as WordSectionSpacing,
    zoomLevel: 100,
    showRuler: true,
    hiddenSections: {},
    headerBorderStyle: 'solid' as WordBorderStyle,
    headerBorderColor: '#111111',
  };
};

export const useGuestCvStore = create<GuestCvState>()(
  persist(
    (set, get) => ({
      ...getDefaultPreset('TECH'),

      setProfession: (profession: ProfessionType) => {
        const defaultData = getDefaultPreset(profession);
        set({
          profession,
          title: defaultData.title,
          targetPosition: defaultData.targetPosition,
          personalInfo: defaultData.personalInfo,
          sections: defaultData.sections,
          themeConfig: defaultData.themeConfig,
          docFont: defaultData.docFont,
        });
      },

      updateTitle: (title: string) => set({ title }),

      updateTargetPosition: (targetPosition: string) => set({ targetPosition }),

      updatePersonalInfo: (info: Partial<PersonalInfo>) => {
        set((state) => ({
          personalInfo: { ...state.personalInfo, ...info },
        }));
      },

      addSection: (type: SectionType, title: string, content = {}) => {
        set((state) => {
          const newSection: PresetSection = {
            type,
            title,
            orderIndex: state.sections.length,
            content,
          };
          return { sections: [...state.sections, newSection] };
        });
      },

      updateSection: (index: number, patch: Partial<PresetSection>) => {
        set((state) => {
          const updated = [...state.sections];
          if (updated[index]) {
            updated[index] = { ...updated[index], ...patch };
          }
          return { sections: updated };
        });
      },

      deleteSection: (index: number) => {
        set((state) => ({
          sections: state.sections
            .filter((_, i) => i !== index)
            .map((s, idx) => ({ ...s, orderIndex: idx })),
        }));
      },

      moveSection: (fromIndex: number, toIndex: number) => {
        set((state) => {
          if (toIndex < 0 || toIndex >= state.sections.length) return state;
          const updated = [...state.sections];
          const [moved] = updated.splice(fromIndex, 1);
          if (moved) {
            updated.splice(toIndex, 0, moved);
          }
          return {
            sections: updated.map((s, idx) => ({ ...s, orderIndex: idx })),
          };
        });
      },

      reorderSections: (newSections: PresetSection[]) => {
        const indexed = newSections.map((sec, idx) => ({ ...sec, orderIndex: idx }));
        set({ sections: indexed });
      },

      importDraftSections: (drafts: any[], replace = false) => {
        set((state) => {
          const newSections: PresetSection[] = drafts.map((d, i) => ({
            id: d.id,
            type: d.type || 'EXPERIENCE',
            title: d.title || d.type || `Section ${i + 1}`,
            orderIndex: replace ? i : state.sections.length + i,
            content: d.content || {},
          }));
          return {
            sections: replace ? newSections : [...state.sections, ...newSections],
          };
        });
      },

      updateThemeConfig: (config: Partial<ThemeConfig>) => {
        set((state) => ({
          themeConfig: { ...state.themeConfig, ...config },
        }));
      },

      setActiveView: (activeView: 'preview' | 'edit') => set({ activeView }),

      resetToPreset: (profession?: ProfessionType) => {
        const targetProf = profession || get().profession;
        set(getDefaultPreset(targetProf));
      },

      translateCvToLanguage: (targetLang: 'vi' | 'en') => {
        const { targetPosition, personalInfo, sections } = get();
        const translated = translateCvData(targetPosition, personalInfo, sections, targetLang);
        set({
          targetPosition: translated.targetPosition,
          personalInfo: translated.personalInfo,
          sections: translated.sections,
        });
      },

      // Word formatting actions
      setDocFont: (docFont: WordFont) => set({ docFont }),
      setDocFontSize: (docFontSize: WordFontSize) => set({ docFontSize }),
      setDocMargins: (docMargins: WordMargins) => {
        const topBottom = docMargins === 'narrow' ? 52 : docMargins === 'wide' ? 96 : 84;
        set({ docMargins, docMarginTop: topBottom, docMarginBottom: topBottom });
      },
      setDocMarginTop: (docMarginTop: number) => set({ docMarginTop }),
      setDocMarginBottom: (docMarginBottom: number) => set({ docMarginBottom }),
      setDocLayout: (docLayout: WordLayout) => {
        set((state) => {
          if (docLayout === 'two-column') {
            // Intelligent section placement when switching to 2-column mode:
            // Ensure balanced distribution so Page 1 utilizes available column space!
            const updatedSections: PresetSection[] = state.sections.map((sec) => {
              // If already explicitly assigned by user, keep it
              if (sec.column === 'left' || sec.column === 'right') {
                return sec;
              }
              // Intelligent column assignment based on semantic type:
              // Left sidebar: Skills, Certifications
              // Right main: Experience, Projects, Education (placed in main if room available)
              const defaultCol: 'left' | 'right' = (sec.type === 'SKILL' || sec.type === 'CERTIFICATION') ? 'left' : 'right';
              return { ...sec, column: defaultCol };
            });
            return { docLayout, sections: updatedSections };
          }
          return { docLayout };
        });
      },
      setDocAlign: (docAlign: WordAlign) => set({ docAlign }),
      setDocLineHeight: (docLineHeight: string) => set({ docLineHeight }),
      setSectionSpacing: (sectionSpacing: WordSectionSpacing) => set({ sectionSpacing }),
      setZoomLevel: (zoomLevel: number) => set({ zoomLevel }),
      setShowRuler: (showRuler: boolean) => set({ showRuler }),
      toggleSectionVisibility: (index: number) => {
        set((state) => ({
          hiddenSections: {
            ...state.hiddenSections,
            [index]: !state.hiddenSections[index],
          },
        }));
      },
      setHeaderBorderStyle: (headerBorderStyle: WordBorderStyle) => set({ headerBorderStyle }),
      setHeaderBorderColor: (headerBorderColor: string) => set({ headerBorderColor }),
    }),
    {
      name: 'vitaezy_guest_cv_draft',
    }
  )
);
