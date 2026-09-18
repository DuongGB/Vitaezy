import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SectionType } from '../../../types';
import { ProfessionType, INDUSTRY_PRESETS, PresetSection } from '../utils/industryPresets';

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  website?: string;
  github?: string;
  linkedin?: string;
}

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
  
  // Actions
  setProfession: (profession: ProfessionType) => void;
  updateTitle: (title: string) => void;
  updateTargetPosition: (target: string) => void;
  updatePersonalInfo: (info: Partial<PersonalInfo>) => void;
  addSection: (type: SectionType, title: string, content?: Record<string, any>) => void;
  updateSection: (index: number, patch: Partial<PresetSection>) => void;
  deleteSection: (index: number) => void;
  reorderSections: (newSections: PresetSection[]) => void;
  importDraftSections: (drafts: any[], replace?: boolean) => void;
  updateThemeConfig: (config: Partial<ThemeConfig>) => void;
  setActiveView: (view: 'preview' | 'edit') => void;
  resetToPreset: (profession?: ProfessionType) => void;
}

const getDefaultPreset = (type: ProfessionType = 'TECH') => {
  const preset = INDUSTRY_PRESETS[type];
  const themeMap: Record<ProfessionType, ThemeConfig> = {
    TECH: { fontFamily: 'font-sans', primaryColor: '#2563eb', layoutStyle: 'modern' },
    CREATIVE: { fontFamily: 'font-sans', primaryColor: '#db2777', layoutStyle: 'minimal' },
    BUSINESS: { fontFamily: 'font-sans', primaryColor: '#0f766e', layoutStyle: 'classic' },
    ACADEMIC: { fontFamily: 'font-serif', primaryColor: '#4338ca', layoutStyle: 'classic' },
  };

  return {
    profession: type,
    title: preset.title,
    targetPosition: preset.targetPosition,
    personalInfo: preset.personalInfo,
    sections: JSON.parse(JSON.stringify(preset.sections)),
    themeConfig: themeMap[type],
    activeView: 'edit' as const,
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

      reorderSections: (newSections: PresetSection[]) => {
        const indexed = newSections.map((sec, idx) => ({ ...sec, orderIndex: idx }));
        set({ sections: indexed });
      },

      importDraftSections: (drafts: any[], replace = false) => {
        set((state) => {
          const newSections: PresetSection[] = drafts.map((d, i) => ({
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
    }),
    {
      name: 'vitaezy_guest_cv_draft',
    }
  )
);
