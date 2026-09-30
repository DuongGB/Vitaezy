import React, { createContext, useContext, useMemo, useCallback } from 'react';

export interface PortfolioEditorContextValue {
  lang: 'vi' | 'en';
  isEditable: boolean;
  isDarkMode: boolean;
  customTexts: Record<string, string>;
  updateCustomText: (key: string, value: string) => void;
  tPortfolio: (key: string, defaultVi: string, defaultEn: string) => string;
}

const PortfolioEditorContext = createContext<PortfolioEditorContextValue>({
  lang: 'vi',
  isEditable: false,
  isDarkMode: false,
  customTexts: {},
  updateCustomText: () => {},
  tPortfolio: (_key, defaultVi, _defaultEn) => defaultVi,
});

export interface PortfolioEditorProviderProps {
  children: React.ReactNode;
  lang?: 'vi' | 'en';
  isEditable?: boolean;
  isDarkMode?: boolean;
  customTexts?: Record<string, string>;
  onUpdateCustomText?: (key: string, value: string) => void;
}

export const PortfolioEditorProvider: React.FC<PortfolioEditorProviderProps> = ({
  children,
  lang = 'vi',
  isEditable = false,
  isDarkMode = false,
  customTexts = {},
  onUpdateCustomText,
}) => {
  const handleUpdateCustomText = useCallback(
    (key: string, value: string) => {
      if (onUpdateCustomText) {
        onUpdateCustomText(key, value);
      }
    },
    [onUpdateCustomText]
  );

  const tPortfolio = useCallback(
    (key: string, defaultVi: string, defaultEn: string): string => {
      // 1. If user previously customized this text, always prioritize user edit
      if (customTexts[key] && customTexts[key].trim() !== '') {
        return customTexts[key];
      }
      // 2. Otherwise fall back to template language
      return lang === 'en' ? defaultEn : defaultVi;
    },
    [customTexts, lang]
  );

  const value = useMemo(
    () => ({
      lang,
      isEditable,
      isDarkMode,
      customTexts,
      updateCustomText: handleUpdateCustomText,
      tPortfolio,
    }),
    [lang, isEditable, isDarkMode, customTexts, handleUpdateCustomText, tPortfolio]
  );

  return (
    <PortfolioEditorContext.Provider value={value}>
      {children}
    </PortfolioEditorContext.Provider>
  );
};

export const usePortfolioEditor = (): PortfolioEditorContextValue => {
  return useContext(PortfolioEditorContext);
};
