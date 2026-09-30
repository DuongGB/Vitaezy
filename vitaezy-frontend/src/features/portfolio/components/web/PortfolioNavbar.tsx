import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, X, Download, Send } from 'lucide-react';
import { sanitizeUrl } from '../../utils/themeUtils';
import { usePortfolioEditor } from '../../context/PortfolioEditorContext';
import { PortfolioEditableText } from './PortfolioEditableText';

export interface PortfolioNavbarProps {
  candidateName: string;
  candidatePosition?: string;
  userAvatar?: string | null;
  primaryColor?: string;
  secondaryColor?: string;
  isDarkMode?: boolean;
  hasProjects?: boolean;
  hasExperience?: boolean;
  hasSkills?: boolean;
  hasEducation?: boolean;
  cvDownloadUrl?: string;
  onContactClick?: () => void;
  deviceMode?: 'desktop' | 'tablet' | 'mobile';
}

export const PortfolioNavbar: React.FC<PortfolioNavbarProps> = ({
  candidateName,
  candidatePosition,
  userAvatar,
  primaryColor = '#2563eb',
  secondaryColor = '#06b6d4',
  isDarkMode = false,
  hasProjects = true,
  hasExperience = true,
  hasSkills = true,
  hasEducation = true,
  cvDownloadUrl,
  onContactClick,
  deviceMode = 'desktop',
}) => {
  const { t } = useTranslation();
  const { tPortfolio } = usePortfolioEditor();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const isMobileMode = deviceMode === 'mobile';

  useEffect(() => {
    const win = navRef.current?.ownerDocument?.defaultView || window;
    const handleScroll = () => {
      setIsScrolled((win.scrollY || win.pageYOffset || 0) > 20);
    };
    win.addEventListener('scroll', handleScroll, { passive: true });
    return () => win.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const doc = navRef.current?.ownerDocument || document;
    const element = doc.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const scrollToTop = () => {
    const win = navRef.current?.ownerDocument?.defaultView || window;
    win.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { id: 'about', label: tPortfolio('nav_about', 'Giới thiệu', 'About'), show: true },
    { id: 'projects', label: tPortfolio('nav_projects', 'Dự án tiêu biểu', 'Featured Projects'), show: hasProjects },
    { id: 'experience', label: tPortfolio('nav_experience', 'Kinh nghiệm', 'Experience'), show: hasExperience },
    { id: 'skills', label: tPortfolio('nav_skills', 'Kỹ năng', 'Skills'), show: hasSkills },
    { id: 'education', label: tPortfolio('nav_education', 'Học vấn & Bằng cấp', 'Education & Credentials'), show: hasEducation },
  ].filter((item) => item.show);

  const navBackground = isDarkMode
    ? isScrolled
      ? 'bg-[#080C14]/90 border-slate-800/80 shadow-lg shadow-black/20'
      : 'bg-[#080C14]/60 border-slate-800/40'
    : isScrolled
      ? 'bg-white/90 border-slate-200/80 shadow-sm shadow-slate-900/5'
      : 'bg-white/60 border-slate-200/40';

  const textColor = isDarkMode ? 'text-slate-200' : 'text-slate-700';
  const textMuted = isDarkMode ? 'text-slate-400' : 'text-slate-500';

  const monogram = candidateName
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'VZ';

  return (
    <header
      ref={navRef}
      role="navigation"
      className={`sticky top-0 z-50 w-full backdrop-blur-md transition-all duration-300 border-b ${navBackground}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand Identity / Avatar / Name */}
        <button
          type="button"
          onClick={scrollToTop}
          className="flex items-center gap-3 group text-left cursor-pointer transition-transform active:scale-95"
        >
          {userAvatar ? (
            <img
              src={userAvatar}
              alt={candidateName}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-primary/20 group-hover:ring-primary/60 transition-all shadow-xs"
            />
          ) : (
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shadow-xs text-white transition-all group-hover:scale-105"
              style={{
                background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
              }}
            >
              {monogram}
            </div>
          )}
          <div className="min-w-0">
            <span className={`block font-bold text-sm sm:text-base leading-tight truncate ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              {candidateName}
            </span>
            {candidatePosition && (
              <span className={`block text-[11px] truncate font-medium ${textMuted} flex items-center gap-1`}>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 inline-block animate-pulse" />
                {candidatePosition}
              </span>
            )}
          </div>
        </button>

        {/* Center: Desktop Navigation Links */}
        {!isMobileMode && (
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className={`px-3 py-1.5 rounded-lg text-xs lg:text-sm font-medium transition-colors hover:text-primary ${textColor} hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer`}
              >
                {link.label}
              </button>
            ))}
          </nav>
        )}

        {/* Right: Action CTAs */}
        {!isMobileMode && (
          <div className="hidden sm:flex items-center gap-2.5">
            {sanitizeUrl(cvDownloadUrl) && (
              <a
                href={sanitizeUrl(cvDownloadUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  isDarkMode
                    ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Download size={13} />
                <PortfolioEditableText
                  textKey="nav_btn_download_cv"
                  defaultVi="Tải CV"
                  defaultEn="Download CV"
                />
              </a>
            )}

            <button
              type="button"
              onClick={onContactClick ? onContactClick : () => scrollToSection('contact')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white shadow-xs transition-all hover:opacity-95 hover:shadow-md cursor-pointer active:scale-95"
              style={{ backgroundColor: primaryColor }}
            >
              <Send size={12} />
              <PortfolioEditableText
                textKey="nav_btn_contact"
                defaultVi="Liên hệ"
                defaultEn="Contact"
              />
            </button>
          </div>
        )}

        {/* Mobile Hamburger Toggle */}
        <div className={`flex ${isMobileMode ? '' : 'sm:hidden'} items-center gap-2`}>
          <button
            type="button"
            onClick={onContactClick ? onContactClick : () => scrollToSection('contact')}
            className="p-1.5 rounded-lg text-white text-xs font-semibold shadow-2xs"
            style={{ backgroundColor: primaryColor }}
          >
            <Send size={14} />
          </button>

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-lg border transition-colors ${
              isDarkMode
                ? 'border-slate-800 text-slate-200 hover:bg-slate-800'
                : 'border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          data-testid="mobile-drawer"
          className={`flex flex-col border-b px-4 pt-3 pb-5 space-y-2 animate-in slide-in-from-top-2 duration-200 ${
            isDarkMode ? 'bg-[#080C14] border-slate-800' : 'bg-white border-slate-200 shadow-lg'
          }`}
        >
          {navLinks.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollToSection(link.id)}
              className={`w-full block text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${textColor} hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.98] cursor-pointer`}
            >
              {link.label}
            </button>
          ))}

          {sanitizeUrl(cvDownloadUrl) && (
            <a
              href={sanitizeUrl(cvDownloadUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold border mt-2 transition-all ${
                isDarkMode ? 'border-slate-700 text-slate-200 hover:bg-slate-800' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Download size={14} />
              <span>{t('portfolio.web.downloadCv', 'Tải CV')}</span>
            </a>
          )}
        </div>
      )}
    </header>
  );
};
