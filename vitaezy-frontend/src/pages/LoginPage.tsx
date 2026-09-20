import React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Lock, ShieldCheck, FileText, Sparkles, Layers } from 'lucide-react';
import { useAuth } from '../features/auth/hooks/useAuth';
import { LanguageSwitcher } from '../shared/components/LanguageSwitcher';

export const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleBack = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleGithubLogin = () => {
    window.location.href = 'http://localhost:8080/oauth2/authorization/github';
  };

  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:8080/oauth2/authorization/google';
  };

  return (
    <div className="min-h-[100dvh] flex flex-col justify-between p-4 sm:p-8">
      {/* TOP BAR: Navigation & Utilities */}
      <header className="max-w-6xl mx-auto w-full flex items-center justify-between py-2">
        {/* Back Button */}
        <button
          type="button"
          onClick={handleBack}
          className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#EAEAEA] bg-white hover:bg-[#F7F6F3] text-xs font-medium text-[#111111] transition-all hover:-translate-x-0.5 active:scale-[0.98] shadow-sm"
          title={t('auth.backToHomeFull', 'Quay lại trang trước')}
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#787774] group-hover:text-[#111111] transition-colors" />
          <span>{t('auth.backToHome', 'Quay lại')}</span>
        </button>

        {/* Brand Center */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#111111] hover:opacity-80 transition-opacity"
          >
            Vitaezy
          </button>
          <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-widest text-[#787774] px-2 py-0.5 rounded-full bg-[#F7F6F3] border border-[#EAEAEA]">
            {t('nav.studioBadge', 'Studio')}
          </span>
        </div>

        {/* Right Utility: Language Switcher */}
        <div className="flex items-center gap-2">
          <LanguageSwitcher variant="toggle" />
        </div>
      </header>

      {/* MAIN CONTAINER: Editorial Split Screen */}
      <main className="max-w-6xl mx-auto w-full my-auto py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* LEFT COLUMN: Editorial Value Story (Visible on desktop & tablet) */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              {/* Eyebrow badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] font-mono text-[#787774] bg-[#F7F6F3] border border-[#EAEAEA] mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
                <span>[ 00. AUTHENTICATION & WORKSPACE ]</span>
              </div>

              {/* Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-[#111111] leading-[1.12] tracking-tight">
                {t('auth.editorialHeadline', 'Kiến tạo hồ sơ sự nghiệp chuẩn mực.')}
              </h1>

              {/* Subtitle */}
              <p className="mt-3 text-sm sm:text-base text-[#787774] font-normal leading-relaxed max-w-xl">
                {t('auth.editorialSub', 'Soạn thảo trực tiếp trên khổ A4 chuẩn Word, đồng bộ GitHub và tối ưu ATS bằng AI.')}
              </p>
            </div>

            {/* Micro-bento feature cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              <div className="p-4 rounded-xl bg-white border border-[#EAEAEA] space-y-2 shadow-soft-ambient">
                <div className="w-8 h-8 rounded-lg bg-[#F7F6F3] border border-[#EAEAEA] flex items-center justify-center text-[#111111]">
                  <FileText className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-semibold text-[#111111] font-mono">
                  {t('auth.featA4Title', 'Chuẩn khổ A4 Word')}
                </h2>
                <p className="text-[11px] text-[#787774] leading-relaxed">
                  {t('auth.featA4Desc', 'Chỉnh sửa trực quan trên mặt giấy, xuất PDF chuẩn in ấn')}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#EAEAEA] space-y-2 shadow-soft-ambient">
                <div className="w-8 h-8 rounded-lg bg-[#F7F6F3] border border-[#EAEAEA] flex items-center justify-center text-[#111111]">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-semibold text-[#111111] font-mono">
                  {t('auth.featAiTitle', 'Trợ lý AI & ATS')}
                </h2>
                <p className="text-[11px] text-[#787774] leading-relaxed">
                  {t('auth.featAiDesc', 'So khớp JD và tối ưu từ khóa vượt qua bộ lọc tuyển dụng')}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#EAEAEA] space-y-2 shadow-soft-ambient">
                <div className="w-8 h-8 rounded-lg bg-[#F7F6F3] border border-[#EAEAEA] flex items-center justify-center text-[#111111]">
                  <Layers className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-semibold text-[#111111] font-mono">
                  {t('auth.featCloudTitle', 'Lưu trữ đám mây')}
                </h2>
                <p className="text-[11px] text-[#787774] leading-relaxed">
                  {t('auth.featCloudDesc', 'Đồng bộ đa thiết bị, chia sẻ link Portfolio chuyên nghiệp')}
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Auth Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-7 sm:p-9 shadow-[0_12px_40px_-8px_rgba(0,0,0,0.06)] relative w-full max-w-md">
              {/* Header inside Card */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#F7F6F3]">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#F7F6F3] border border-[#EAEAEA] flex items-center justify-center text-[#111111]">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#787774]">
                    Vitaezy Access
                  </span>
                </div>

                
              </div>

              {/* Title & Description */}
              <div className="mb-6">
                <h2 className="text-2xl font-serif font-bold text-[#111111]">
                  {t('auth.signInTitle', 'Đăng nhập vào Vitaezy')}
                </h2>
                <p className="text-xs sm:text-sm text-[#787774] mt-1.5 leading-relaxed">
                  {t('auth.signInDesc', 'Tạo dựng hồ sơ CV & Portfolio chuyên nghiệp trong vài phút')}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 mb-6">
                {/* GitHub */}
                <button
                  type="button"
                  onClick={handleGithubLogin}
                  className="w-full group py-3 px-4 rounded-xl bg-[#111111] text-white hover:bg-[#2A2A2A] active:scale-[0.99] transition-all text-xs sm:text-sm font-medium flex items-center justify-center gap-3 shadow-sm"
                >
                  <svg className="w-4 h-4 fill-current shrink-0 group-hover:scale-105 transition-transform" viewBox="0 0 24 24">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                  <span>{t('auth.githubLogin', 'Tiếp tục với GitHub')}</span>
                </button>

                {/* Google */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="w-full group py-3 px-4 rounded-xl border border-[#EAEAEA] bg-white text-[#111111] hover:bg-[#F7F6F3] active:scale-[0.99] transition-all text-xs sm:text-sm font-medium flex items-center justify-center gap-3 shadow-sm"
                >
                  <svg className="w-4 h-4 shrink-0 group-hover:scale-105 transition-transform" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span>{t('auth.googleLogin', 'Tiếp tục với Google')}</span>
                </button>
              </div>

              {/* Security notice banner */}
              <div className="rounded-xl bg-[#FBFBFA] border border-[#EAEAEA] p-3.5 flex items-start gap-2.5 mb-6 text-left">
                <ShieldCheck className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                <p className="text-[11px] text-[#787774] leading-relaxed">
                  {t('auth.securityNote', 'Xác thực bảo mật OAuth 2.0. Không bao giờ lưu trữ mật khẩu.')}
                </p>
              </div>

              {/* Terms and conditions */}
              <p className="text-[11px] text-[#8C8B88] text-center leading-relaxed">
                {t('auth.termsAgree', 'Bằng việc tiếp tục, bạn đồng ý với Điều khoản dịch vụ và Chính sách quyền riêng tư của Vitaezy.')}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER: Minimal Editorial Watermark */}
      <footer className="max-w-6xl mx-auto w-full py-4 text-center border-t border-[#EAEAEA]/60">
        <p className="text-[11px] font-mono text-[#8C8B88]">
          &copy; {new Date().getFullYear()} Vitaezy Studio &bull; Editorial Resume &amp; Portfolio Architecture
        </p>
      </footer>
    </div>
  );
};

