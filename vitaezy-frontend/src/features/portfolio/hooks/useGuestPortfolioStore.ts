import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Section, Template, ThemeConfig } from '@/types';

export const defaultGuestThemeConfig: ThemeConfig = {
  primaryColor: '#2563eb',
  secondaryColor: '#06b6d4',
  backgroundColor: '#ffffff',
  textColor: '#1f2937',
  fontFamily: "'Inter', sans-serif",
  headingFontFamily: "'Inter', sans-serif",
  fontSize: 'medium',
  customName: 'Ứng viên Vitaezy',
  customPosition: 'Chuyên gia chuyên môn',
  customBio: '',
  customAvatarUrl: null,
  sourceType: 'SCRATCH',
  customSections: [],
  sectionOrder: [],
  sectionVisibility: {},
};

export interface GuestPortfolioState {
  templateId: string;
  template: Template | null;
  themeConfig: ThemeConfig;
  slug: string;
  isPublic: boolean;
  isDirty: boolean;

  // Actions
  initFromTemplate: (template: Template) => void;
  initFromParsedCv: (parsedSections: Section[], personalInfo: any, template?: Template) => void;
  updateThemeConfig: (config: Partial<ThemeConfig>) => void;
  setTemplateId: (id: string, template?: Template) => void;
  setSlug: (slug: string) => void;
  setIsPublic: (isPublic: boolean) => void;
  addSection: (section: Section) => void;
  removeSection: (sectionId: string) => void;
  updateSection: (sectionId: string, updated: Partial<Section>) => void;
  reorderSections: (newOrder: string[]) => void;
  resetDraft: () => void;
}

export const useGuestPortfolioStore = create<GuestPortfolioState>()(
  persist(
    (set) => ({
      templateId: '',
      template: null,
      themeConfig: defaultGuestThemeConfig,
      slug: '',
      isPublic: true,
      isDirty: false,

      initFromTemplate: (template: Template) => {
        set({
          templateId: template.id,
          template,
          themeConfig: {
            ...defaultGuestThemeConfig,
            sourceType: 'SCRATCH',
            customSections: [],
          },
          isDirty: true,
        });
      },

      initFromParsedCv: (parsedSections: Section[], personalInfo: any, template?: Template) => {
        set((state) => ({
          templateId: template ? template.id : state.templateId,
          template: template || state.template,
          themeConfig: {
            ...state.themeConfig,
            sourceType: 'CV_IMPORTED',
            customName: personalInfo?.fullName || state.themeConfig.customName,
            customPosition: personalInfo?.targetPosition || personalInfo?.role || state.themeConfig.customPosition,
            customBio: personalInfo?.summary || state.themeConfig.customBio,
            customAvatarUrl: personalInfo?.avatarUrl || state.themeConfig.customAvatarUrl,
            customSections: parsedSections,
            sectionOrder: parsedSections.map((s) => s.id),
          },
          isDirty: true,
        }));
      },

      updateThemeConfig: (newConfig: Partial<ThemeConfig>) => {
        set((state) => ({
          themeConfig: { ...state.themeConfig, ...newConfig },
          isDirty: true,
        }));
      },

      setTemplateId: (id: string, template?: Template) => {
        set({ templateId: id, template: template || null, isDirty: true });
      },

      setSlug: (slug: string) => set({ slug, isDirty: true }),

      setIsPublic: (isPublic: boolean) => set({ isPublic, isDirty: true }),

      addSection: (section: Section) => {
        set((state) => {
          const currentSections = state.themeConfig.customSections || [];
          const updated = [...currentSections, section];
          return {
            themeConfig: {
              ...state.themeConfig,
              customSections: updated,
              sectionOrder: [...(state.themeConfig.sectionOrder || []), section.id],
            },
            isDirty: true,
          };
        });
      },

      removeSection: (sectionId: string) => {
        set((state) => {
          const currentSections = state.themeConfig.customSections || [];
          const updated = currentSections.filter((s) => s.id !== sectionId);
          return {
            themeConfig: {
              ...state.themeConfig,
              customSections: updated,
              sectionOrder: (state.themeConfig.sectionOrder || []).filter((id) => id !== sectionId),
            },
            isDirty: true,
          };
        });
      },

      updateSection: (sectionId: string, updated: Partial<Section>) => {
        set((state) => {
          const currentSections = state.themeConfig.customSections || [];
          const updatedSections = currentSections.map((s) =>
            s.id === sectionId ? { ...s, ...updated } : s
          );
          return {
            themeConfig: {
              ...state.themeConfig,
              customSections: updatedSections,
            },
            isDirty: true,
          };
        });
      },

      reorderSections: (newOrder: string[]) => {
        set((state) => ({
          themeConfig: {
            ...state.themeConfig,
            sectionOrder: newOrder,
          },
          isDirty: true,
        }));
      },

      resetDraft: () => {
        set({
          templateId: '',
          template: null,
          themeConfig: defaultGuestThemeConfig,
          slug: '',
          isPublic: true,
          isDirty: false,
        });
      },
    }),
    {
      name: 'vitaezy_guest_portfolio_draft',
    }
  )
);
