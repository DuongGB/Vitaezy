import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SectionType } from '../../../types';
import { ProfessionType, PresetSection, getIndustryPreset } from '../utils/industryPresets';
import { translateCvData } from '../utils/cvContentTranslator';

// Safe localStorage wrapper to prevent QuotaExceededError and private browsing crashes in Production
const safeLocalStorage = {
  getItem: (name: string): string | null => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    try {
      localStorage.setItem(name, value);
    } catch (e) {
      console.warn('LocalStorage quota exceeded or storage disabled, skipping persist:', e);
    }
  },
  removeItem: (name: string): void => {
    try {
      localStorage.removeItem(name);
    } catch {
      // Ignore
    }
  },
};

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
export type WordColumnRatio = '35-65' | '50-50' | '65-35' | '30-70';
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
  docColumnRatio: WordColumnRatio;
  docAlign: WordAlign;
  docLineHeight: string;
  sectionSpacing: WordSectionSpacing;
  zoomLevel: number;
  showRuler: boolean;
  hiddenSections: Record<number, boolean>;
  headerBorderStyle: WordBorderStyle;
  headerBorderColor: string;

  // Tracks the language of the current CV content (separate from UI language)
  contentLang: 'vi' | 'en';

  // Actions
  setProfession: (profession: ProfessionType, lang?: 'vi' | 'en') => void;
  updateTitle: (title: string) => void;
  updateTargetPosition: (target: string) => void;
  updatePersonalInfo: (info: Partial<PersonalInfo>) => void;
  addSection: (type: SectionType, title: string, content?: Record<string, any>) => void;
  updateSection: (index: number, patch: Partial<PresetSection>) => void;
  deleteSection: (index: number) => void;
  moveSection: (fromIndex: number, toIndex: number) => void;
  moveSectionToColumn: (index: number, targetColumn: 'left' | 'right') => void;
  reorderSectionInDocument: (fromIndex: number, toIndex: number, targetColumn?: 'left' | 'right') => void;
  duplicateSection: (index: number) => void;
  reorderSections: (newSections: PresetSection[]) => void;
  importDraftSections: (drafts: any[], replace?: boolean) => void;
  updateThemeConfig: (config: Partial<ThemeConfig>) => void;
  setActiveView: (view: 'preview' | 'edit') => void;
  resetToPreset: (profession?: ProfessionType, lang?: 'vi' | 'en') => void;
  translateCvToLanguage: (targetLang: 'vi' | 'en') => void;

  // Word Formatter Actions
  setDocFont: (font: WordFont) => void;
  setDocFontSize: (size: WordFontSize) => void;
  setDocMargins: (margins: WordMargins) => void;
  setDocMarginTop: (top: number) => void;
  setDocMarginBottom: (bottom: number) => void;
  setDocLayout: (layout: WordLayout) => void;
  setDocColumnRatio: (ratio: WordColumnRatio) => void;
  autoBalanceColumns: () => void;
  reorderSectionItem: (sectionIndex: number, fromItemIndex: number, toItemIndex: number) => void;
  setDocAlign: (align: WordAlign) => void;
  setDocLineHeight: (lh: string) => void;
  setSectionSpacing: (spacing: WordSectionSpacing) => void;
  setZoomLevel: (zoom: number) => void;
  setShowRuler: (show: boolean) => void;
  toggleSectionVisibility: (index: number) => void;
  setHeaderBorderStyle: (style: WordBorderStyle) => void;
  setHeaderBorderColor: (color: string) => void;
}

const getDefaultPreset = (type: ProfessionType = 'TECH', lang: 'vi' | 'en' = 'vi') => {
  const preset = getIndustryPreset(type, lang);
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
    docColumnRatio: '35-65' as WordColumnRatio,
    docAlign: 'left' as WordAlign,
    docLineHeight: '1.5',
    sectionSpacing: 'normal' as WordSectionSpacing,
    zoomLevel: 100,
    showRuler: true,
    hiddenSections: {},
    headerBorderStyle: 'solid' as WordBorderStyle,
    headerBorderColor: '#111111',
    contentLang: lang,
  };
};

export const useGuestCvStore = create<GuestCvState>()(
  persist(
    (set, get) => ({
      ...getDefaultPreset('TECH', 'vi'),

      setProfession: (profession: ProfessionType, lang?: 'vi' | 'en') => {
        const targetLang = lang || (localStorage.getItem('vitaezy_lang') === 'en' ? 'en' : 'vi');
        const defaultData = getDefaultPreset(profession, targetLang);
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
            const current = updated[index];
            const newCol = patch.column !== undefined ? patch.column : current.column;
            const isPinned = patch.isUserPinned !== undefined ? patch.isUserPinned : (patch.column ? true : current.isUserPinned);
            updated[index] = { 
              ...current, 
              ...patch,
              ...(newCol ? { column: newCol } : {}),
              ...(isPinned !== undefined ? { isUserPinned: isPinned } : {}),
              content: {
                ...current.content,
                ...(patch.content || {}),
                ...(newCol ? { column: newCol } : {}),
                ...(isPinned !== undefined ? { isUserPinned: isPinned } : {}),
              }
            };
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

      moveSectionToColumn: (index: number, targetColumn: 'left' | 'right') => {
        set((state) => {
          const updated = [...state.sections];
          if (!updated[index]) return state;
          const sec = updated[index];
          updated[index] = {
            ...sec,
            column: targetColumn,
            isUserPinned: true,
            content: {
              ...sec.content,
              column: targetColumn,
              isUserPinned: true,
            },
          };
          return { sections: updated };
        });
      },

      reorderSectionInDocument: (fromIndex: number, toIndex: number, targetColumn?: 'left' | 'right') => {
        set((state) => {
          if (fromIndex < 0 || fromIndex >= state.sections.length) return state;
          if (toIndex < 0 || toIndex >= state.sections.length) return state;
          const updated = [...state.sections];
          const [moved] = updated.splice(fromIndex, 1);
          if (!moved) return state;

          if (targetColumn) {
            moved.column = targetColumn;
            moved.isUserPinned = true;
            moved.content = {
              ...moved.content,
              column: targetColumn,
              isUserPinned: true,
            };
          }

          updated.splice(toIndex, 0, moved);
          return {
            sections: updated.map((s, idx) => ({ ...s, orderIndex: idx })),
          };
        });
      },

      duplicateSection: (index: number) => {
        set((state) => {
          const sec = state.sections[index];
          if (!sec) return state;
          const duplicated: PresetSection = {
            ...JSON.parse(JSON.stringify(sec)),
            id: undefined,
            title: `${sec.title} (Bản sao)`,
            orderIndex: index + 1,
            isUserPinned: true,
          };
          const updated = [...state.sections];
          updated.splice(index + 1, 0, duplicated);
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
          const newSections: PresetSection[] = drafts.map((d, i) => {
            const col = d.column || d.content?.column;
            const isPinned = d.isUserPinned ?? d.content?.isUserPinned;
            return {
              id: d.id,
              type: d.type || 'EXPERIENCE',
              title: d.title || d.type || `Section ${i + 1}`,
              orderIndex: replace ? i : state.sections.length + i,
              content: d.content || {},
              column: (col === 'left' || col === 'right') ? col : undefined,
              isUserPinned: isPinned !== undefined ? Boolean(isPinned) : undefined,
            };
          });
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

      resetToPreset: (profession?: ProfessionType, lang?: 'vi' | 'en') => {
        const targetProf = profession || get().profession;
        const targetLang = lang || (localStorage.getItem('vitaezy_lang') === 'en' ? 'en' : 'vi');
        set(getDefaultPreset(targetProf, targetLang));
      },

      translateCvToLanguage: (targetLang: 'vi' | 'en') => {
        const state = get();
        // Skip translation if content is already in the target language
        if (state.contentLang === targetLang) return;
        const { targetPosition, personalInfo, sections } = state;
        const translated = translateCvData(targetPosition, personalInfo, sections, targetLang);
        set({
          targetPosition: translated.targetPosition,
          personalInfo: translated.personalInfo,
          sections: translated.sections,
          contentLang: targetLang,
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
            // Ensures balanced distribution so Page 1 utilizes available column space
            // Left sidebar: Skills, Certifications, Education (concise metrics)
            // Right main: Experience, Projects (in-depth descriptive blocks)
            const updatedSections: PresetSection[] = state.sections.map((sec) => {
              if (sec.isUserPinned && (sec.column === 'left' || sec.column === 'right')) {
                return sec;
              }
              const defaultCol: 'left' | 'right' = (sec.type === 'SKILL' || sec.type === 'CERTIFICATION' || sec.type === 'EDUCATION') ? 'left' : 'right';
              const assignedCol = sec.column || defaultCol;
              return { 
                ...sec, 
                column: assignedCol,
                content: { ...sec.content, column: assignedCol }
              };
            });
            return { docLayout, sections: updatedSections };
          }
          return { docLayout };
        });
      },
      setDocColumnRatio: (docColumnRatio: WordColumnRatio) => set({ docColumnRatio }),
      autoBalanceColumns: () => {
        set((state) => {
          if (state.docLayout !== 'two-column') return state;
          const sections = [...state.sections];

          const getWeight = (sec: PresetSection) => {
            const items = (sec.content as any)?.items || [];
            return 35 + items.length * 28;
          };

          let leftWeight = 0;
          let rightWeight = 0;

          sections.forEach((sec) => {
            const col = sec.column || (['SKILL', 'EDUCATION', 'CERTIFICATION'].includes(sec.type) ? 'left' : 'right');
            if (col === 'left') leftWeight += getWeight(sec);
            else rightWeight += getWeight(sec);
          });

          // If Right column is significantly heavier than Left, move an unpinned section to Left
          if (rightWeight > leftWeight + 70) {
            const candidateIdx = sections.findIndex(
              (s) => !s.isUserPinned && (s.column === 'right' || (!s.column && !['SKILL', 'EDUCATION', 'CERTIFICATION'].includes(s.type))) &&
                ['EDUCATION', 'CERTIFICATION', 'CUSTOM', 'PROJECT'].includes(s.type)
            );
            if (candidateIdx !== -1 && sections[candidateIdx]) {
              const target = sections[candidateIdx]!;
              sections[candidateIdx] = {
                ...target,
                column: 'left',
                content: { ...target.content, column: 'left' },
              };
            }
          } else if (leftWeight > rightWeight + 70) {
            // Vice versa: Left column is significantly heavier, move an unpinned section to Right
            const candidateIdx = sections.findIndex(
              (s) => !s.isUserPinned && (s.column === 'left' || (!s.column && ['SKILL', 'EDUCATION', 'CERTIFICATION'].includes(s.type))) &&
                ['EDUCATION', 'CERTIFICATION', 'CUSTOM', 'PROJECT'].includes(s.type)
            );
            if (candidateIdx !== -1 && sections[candidateIdx]) {
              const target = sections[candidateIdx]!;
              sections[candidateIdx] = {
                ...target,
                column: 'right',
                content: { ...target.content, column: 'right' },
              };
            }
          }

          return { sections };
        });
      },
      reorderSectionItem: (sectionIndex: number, fromItemIndex: number, toItemIndex: number) => {
        set((state) => {
          const sec = state.sections[sectionIndex];
          if (!sec) return state;
          const items = [...((sec.content as any)?.items || [])];
          if (fromItemIndex < 0 || fromItemIndex >= items.length || toItemIndex < 0 || toItemIndex >= items.length) {
            return state;
          }
          const [moved] = items.splice(fromItemIndex, 1);
          if (!moved) return state;
          items.splice(toItemIndex, 0, moved);

          const updated = [...state.sections];
          updated[sectionIndex] = {
            ...sec,
            content: {
              ...sec.content,
              items,
            },
          };
          return { sections: updated };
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
      storage: createJSONStorage(() => safeLocalStorage),
    }
  )
);
