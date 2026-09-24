import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { SUPPORTED_LANGUAGES, SupportedLanguage } from '../i18n';

interface LanguageSwitcherProps {
  variant?: 'dropdown' | 'toggle';
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'dropdown',
  className = ''
}) => {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Normalize current language to 'vi' or 'en'
  const currentLangCode = (i18n.language?.startsWith('en') ? 'en' : 'vi') as SupportedLanguage;
  const currentLang = SUPPORTED_LANGUAGES.find((lang) => lang.code === currentLangCode) || SUPPORTED_LANGUAGES[0];

  const handleLanguageChange = (langCode: SupportedLanguage) => {
    i18n.changeLanguage(langCode);
    localStorage.setItem('vitaezy_lang', langCode);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (variant === 'toggle') {
    return (
      <div className={`inline-flex items-center rounded-full bg-[#F7F6F3] p-0.5 border border-[#EAEAEA] text-[11px] font-mono shrink-0 h-7 ${className}`}>
        <button
          type="button"
          onClick={() => handleLanguageChange('vi')}
          className={`w-7 h-6 flex items-center justify-center rounded-full transition-all text-center leading-none ${
            currentLangCode === 'vi'
              ? 'bg-white text-[#111111] font-semibold shadow-xs'
              : 'text-[#787774] hover:text-[#111111]'
          }`}
        >
          VI
        </button>
        <button
          type="button"
          onClick={() => handleLanguageChange('en')}
          className={`w-7 h-6 flex items-center justify-center rounded-full transition-all text-center leading-none ${
            currentLangCode === 'en'
              ? 'bg-white text-[#111111] font-semibold shadow-xs'
              : 'text-[#787774] hover:text-[#111111]'
          }`}
        >
          EN
        </button>
      </div>
    );
  }

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F7F6F3] border border-[#EAEAEA] hover:bg-[#EFEFEA] text-[#111111] text-xs font-medium transition-colors"
        aria-expanded={isOpen}
        aria-label="Change language"
      >
        <Globe className="w-3.5 h-3.5 text-[#787774]" />
        <span className="font-mono text-[11px] uppercase tracking-wider">{currentLang.code}</span>
        <ChevronDown className="w-3 h-3 text-[#787774] opacity-70" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-36 rounded-xl bg-white border border-[#EAEAEA] shadow-lg py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = currentLangCode === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleLanguageChange(lang.code)}
                className={`w-full flex items-center justify-between px-3 py-1.5 text-xs text-left transition-colors ${
                  isSelected
                    ? 'bg-[#F7F6F3] text-[#111111] font-medium'
                    : 'text-[#555555] hover:bg-[#FAF9F7] hover:text-[#111111]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>{lang.flag}</span>
                  <span>{lang.name}</span>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#111111]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
