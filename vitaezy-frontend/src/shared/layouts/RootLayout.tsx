import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { LayoutDashboard, FileText, Globe, LogOut, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { LanguageSwitcher } from '../components/LanguageSwitcher';

export const RootLayout: React.FC = () => {
  const { t } = useTranslation();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;

  const isEditorActive = pathname === '/' || pathname.startsWith('/editor');
  const isDashboardActive = pathname.startsWith('/dashboard');
  const isCvsActive = pathname.startsWith('/cvs');
  const isPortfoliosActive = pathname.startsWith('/portfolios') || pathname.startsWith('/p/');
  const isTemplatesActive = pathname.startsWith('/templates');
  const isAdminActive = pathname.startsWith('/admin');

  const getNavLinkClass = (isActive: boolean) =>
    isActive
      ? 'px-3.5 py-1.5 rounded-full bg-[#111111] text-white font-medium shadow-xs transition-all flex items-center gap-1.5'
      : 'px-3 py-1.5 rounded-full text-[#787774] hover:text-[#111111] hover:bg-[#F7F6F3] transition-colors flex items-center gap-1.5';

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA] text-[#111111]">
      {/* Floating Island Header (Detached from top - High-End Agency Architecture) */}
      <header className="sticky top-4 z-40 px-4 sm:px-6 pointer-events-none no-print">
        <div className="max-w-5xl mx-auto pointer-events-auto">
          <div className="bg-white/85 backdrop-blur-xl border border-[#EAEAEA] rounded-full px-5 py-2.5 shadow-[0_2px_12px_-2px_rgba(0,0,0,0.04)] flex items-center justify-between">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <span className="font-serif italic font-bold text-xl tracking-tight text-[#111111] group-hover:opacity-75 transition-opacity">
                Vitaezy.
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] font-mono text-[#787774] bg-[#F7F6F3] border border-[#EAEAEA] rounded-full">
                {t('nav.studioBadge', 'Studio')}
              </span>
            </Link>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center space-x-1 text-xs">
              <Link
                to="/"
                className={getNavLinkClass(isEditorActive)}
              >
                {t('nav.editor', 'Trình Soạn Thảo (Word)')}
              </Link>
              {isAuthenticated && (
                <>
                  <Link
                    to="/dashboard"
                    className={getNavLinkClass(isDashboardActive)}
                  >
                    <LayoutDashboard className={`w-3.5 h-3.5 ${isDashboardActive ? 'text-white' : 'text-[#787774]'}`} />
                    <span>{t('nav.dashboard', 'Bảng điều khiển')}</span>
                  </Link>
                  <Link
                    to="/cvs"
                    className={getNavLinkClass(isCvsActive)}
                  >
                    <FileText className={`w-3.5 h-3.5 ${isCvsActive ? 'text-white' : 'text-[#787774]'}`} />
                    <span>{t('nav.cvs', 'Hồ sơ CV')}</span>
                  </Link>
                  <Link
                    to="/portfolios"
                    className={getNavLinkClass(isPortfoliosActive)}
                  >
                    <Globe className={`w-3.5 h-3.5 ${isPortfoliosActive ? 'text-white' : 'text-[#787774]'}`} />
                    <span>{t('nav.portfolios', 'Portfolios')}</span>
                  </Link>
                  {user?.role === 'ADMIN' && (
                    <Link
                      to="/admin/users"
                      className={getNavLinkClass(isAdminActive)}
                    >
                      <ShieldCheck className={`w-3.5 h-3.5 ${isAdminActive ? 'text-white' : 'text-[#787774]'}`} />
                      <span>Quản trị</span>
                    </Link>
                  )}
                </>
              )}
              <Link
                to="/templates"
                className={getNavLinkClass(isTemplatesActive)}
              >
                {t('nav.templates', 'Thư viện Mẫu')}
              </Link>
            </nav>

            {/* Actions: Language Switcher + Auth Actions */}
            <div className="flex items-center gap-2.5">
              {/* Language Switcher */}
              <LanguageSwitcher variant="toggle" />
              {isAuthenticated && user ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 pl-2">
                    {user.avatarUrl ? (
                      <img
                        className="h-6 w-6 rounded-full border border-[#EAEAEA] object-cover"
                        src={user.avatarUrl}
                        alt="User"
                      />
                    ) : (
                      <div className="h-6 w-6 rounded-full bg-[#111111] text-white flex items-center justify-center text-[10px] font-bold">
                        {user.name?.[0]?.toUpperCase() || 'U'}
                      </div>
                    )}
                    <span className="text-xs font-medium text-[#111111] hidden sm:inline">
                      {user.name}
                    </span>
                    {user.role === 'ADMIN' && (
                      <span className="hidden sm:inline-block px-1.5 py-0.2 rounded-full text-[9px] font-mono uppercase bg-[#111111] text-white tracking-widest">
                        Admin
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => logout()}
                    className="p-1.5 text-[#787774] hover:text-[#111111] rounded-full hover:bg-[#F7F6F3] transition-colors"
                    title="Đăng xuất"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="text-xs font-medium text-[#787774] hover:text-[#111111] px-3 py-1.5 transition-colors"
                  >
                    {t('nav.login', 'Đăng nhập')}
                  </Link>

                  {/* Primary Nested CTA Button */}
                  <button
                    onClick={() => {
                      const el = document.getElementById('cv-studio');
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth' });
                      } else {
                        navigate('/');
                      }
                    }}
                    className="group pl-3.5 pr-1.5 py-1 rounded-full bg-[#111111] text-white text-xs font-medium hover:bg-[#2A2A2A] transition-all flex items-center gap-2"
                  >
                    <span>{t('nav.createCv', 'Tạo CV Ngay')}</span>
                    <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <ArrowUpRight className="w-3 h-3 text-white" />
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main App Body */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Minimalist Editorial Footer */}
      <footer className="border-t border-[#EAEAEA] bg-white py-12 text-xs text-[#787774] mt-20 no-print">
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="font-serif italic font-bold text-base text-[#111111]">Vitaezy.</span>
            <span className="text-[#A0A09E] font-mono text-[11px]">{t('footer.slogan', 'The Editorial CV & Portfolio Architect')}</span>
          </div>
          <div className="flex gap-6 text-[11px] font-mono uppercase tracking-wider text-[#787774]">
            <span>Tech</span>
            <span>Creative</span>
            <span>Business</span>
            <span>Academic</span>
          </div>
          <div className="text-[11px] text-[#A0A09E]">
            &copy; {new Date().getFullYear()} Vitaezy. {t('footer.rights', 'All rights reserved.')}
          </div>
        </div>
      </footer>
    </div>
  );
};
