import React, { useState } from 'react';
import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Lock, ShieldCheck, FileText, Sparkles, Layers, Shield, User as UserIcon, AlertCircle } from 'lucide-react';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useAuthStore } from '../features/auth/stores/authStore';
import { authApi } from '../features/auth/api/authApi';
import { queryClient } from '../shared/api/queryClient';
import { LanguageSwitcher } from '../shared/components/LanguageSwitcher';
import { notify } from '../shared/lib/notify';
import { portfolioApi } from '../features/portfolio/api/portfolioApi';
import { createCv, addSection } from '../features/cv/api/cvApi';

export const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Determine intended destination if redirected from a protected route, defaulting to homepage '/'
  const fromLocation = (location.state as { from?: { pathname: string; search?: string } })?.from;
  const fromTarget = fromLocation ? `${fromLocation.pathname}${fromLocation.search || ''}` : null;
  const destination = fromTarget && fromTarget !== '/login' ? fromTarget : '/';

  // Tab mode: 'social' or 'admin'
  const [authMode, setAuthMode] = useState<'social' | 'admin'>('social');

  // Admin form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    if (user?.role === 'ADMIN') {
      return <Navigate to="/admin/users" replace />;
    }
    return <Navigate to={destination} replace />;
  }

  const handleBack = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const backendBaseUrl = import.meta.env.VITE_BACKEND_URL || '';

  const handleGithubLogin = () => {
    if (fromTarget && fromTarget !== '/login') {
      sessionStorage.setItem('vitaezy_auth_redirect', fromTarget);
    }
    window.location.href = `${backendBaseUrl}/oauth2/authorization/github`;
  };

  const handleGoogleLogin = () => {
    if (fromTarget && fromTarget !== '/login') {
      sessionStorage.setItem('vitaezy_auth_redirect', fromTarget);
    }
    window.location.href = `${backendBaseUrl}/oauth2/authorization/google`;
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!username.trim() || !password) {
      const msg = 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.';
      setErrorMsg(msg);
      notify.warning(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const tokenResponse = await authApi.login({
        username: username.trim(),
        password,
      });

      // 1. Store access token in memory (Zustand state) immediately so Axios interceptors have it
      useAuthStore.getState().setAccessToken(tokenResponse.accessToken);

      // 2. Fetch fresh profile with the new access token explicitly
      const profile = await authApi.getCurrentUser(tokenResponse.accessToken);

      // 3. Seed React Query cache to avoid duplicate /v1/auth/me call
      queryClient.setQueryData(['currentUser'], profile);

      // 4. Atomically update Zustand state with profile and access token
      useAuthStore.getState().setAuth(profile, tokenResponse.accessToken);

      const displayName = profile.name || profile.email || 'Admin';
      notify.success(`Đăng nhập thành công! Xin chào ${displayName}.`);

      // Check if there is an explicit request to migrate guest CV draft
      const shouldMigrateDraft = sessionStorage.getItem('vitaezy_migrate_guest_draft') === 'true';
      sessionStorage.removeItem('vitaezy_migrate_guest_draft');
      const savedDraft = localStorage.getItem('vitaezy_guest_cv_draft');
      if (shouldMigrateDraft && savedDraft) {
        try {
          const parsed = JSON.parse(savedDraft);
          const draftState = parsed.state;
          if (draftState && draftState.title) {
            const cvRes = await createCv({
              title: draftState.title || 'Hồ sơ CV Mới',
              targetPosition: draftState.targetPosition || 'Chuyên viên',
            });
            const newCvId = cvRes.data.id;
            if (draftState.sections && draftState.sections.length > 0) {
              for (const sec of draftState.sections) {
                await addSection(newCvId, {
                  type: sec.type,
                  title: sec.title,
                  content: sec.content,
                });
              }
            }
            localStorage.removeItem('vitaezy_guest_cv_draft');
            navigate(`/cvs/${newCvId}/edit`, { replace: true });
            return;
          }
        } catch (migrateErr) {
          console.warn('Lỗi khi tự động di chuyển bản nháp CV:', migrateErr);
        }
      }

      // Check if there is an explicit request to migrate guest Portfolio draft
      const shouldMigratePortfolio = sessionStorage.getItem('vitaezy_migrate_guest_portfolio') === 'true';
      sessionStorage.removeItem('vitaezy_migrate_guest_portfolio');
      const savedPortfolioDraft = localStorage.getItem('vitaezy_guest_portfolio_draft');
      if (shouldMigratePortfolio && savedPortfolioDraft) {
        try {
          const parsed = JSON.parse(savedPortfolioDraft);
          const draftState = parsed.state;
          if (draftState) {
            let res;
            try {
              res = await portfolioApi.createPortfolio({
                templateId: draftState.templateId || undefined,
                slug: draftState.slug || undefined,
                themeConfig: draftState.themeConfig || {},
                isPublic: draftState.isPublic ?? true,
              });
            } catch (slugErr: any) {
              const fallbackSlug = draftState.slug 
                ? `${draftState.slug}-${Math.floor(1000 + Math.random() * 9000)}` 
                : undefined;
              res = await portfolioApi.createPortfolio({
                templateId: draftState.templateId || undefined,
                slug: fallbackSlug,
                themeConfig: draftState.themeConfig || {},
                isPublic: draftState.isPublic ?? true,
              });
            }

            localStorage.removeItem('vitaezy_guest_portfolio_draft');
            notify.success('Đã lưu Portfolio của bạn vào tài khoản thành công!');
            navigate(`/portfolios/${res.id}/edit`, { replace: true });
            return;
          }
        } catch (migrateErr) {
          console.warn('Lỗi khi tự động di chuyển bản nháp portfolio:', migrateErr);
        }
      }

      // Route accordingly
      if (profile.role === 'ADMIN') {
        navigate(destination.startsWith('/admin') ? destination : '/admin/users', { replace: true });
      } else {
        navigate(destination, { replace: true });
      }
    } catch (err: any) {
      useAuthStore.getState().logout();
      let msg = 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại dịch vụ backend.';
      if (err.response?.status === 403) {
        msg = 'Tài khoản này đã bị tạm khoá hoặc vô hiệu hoá.';
      } else if (err.response?.status === 401 || err.response?.status === 400) {
        msg = 'Tên đăng nhập hoặc mật khẩu không chính xác.';
      }
      setErrorMsg(msg);
      notify.error(msg);
    } finally {
      setIsSubmitting(false);
    }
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
          {/* LEFT COLUMN: Editorial Value Story */}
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

          {/* RIGHT COLUMN: Auth Card (Zero Layout Shift with fixed dimensions) */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="bg-white rounded-2xl border border-[#EAEAEA] p-7 sm:p-9 shadow-[0_12px_40px_-8px_rgba(0,0,0,0.06)] relative w-full max-w-md h-[590px] flex flex-col justify-between">
              
              {/* 1. Header inside Card: Mode Switcher (Fixed height & width to prevent shift) */}
              <div className="flex items-center justify-between pb-3 border-b border-[#F7F6F3] h-10 shrink-0">
                <div className="flex items-center gap-2 w-44">
                  <div className="w-7 h-7 rounded-lg bg-[#F7F6F3] border border-[#EAEAEA] flex items-center justify-center text-[#111111] shrink-0">
                    {authMode === 'admin' ? <Shield className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  </div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#787774] truncate">
                    {authMode === 'admin' ? 'Admin Portal' : 'Vitaezy Access'}
                  </span>
                </div>

                {/* Switcher Toggle Buttons */}
                <div className="inline-flex p-0.5 rounded-lg bg-[#F7F6F3] border border-[#EAEAEA] shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('social');
                      setErrorMsg(null);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-mono transition-all ${
                      authMode === 'social'
                        ? 'bg-white text-[#111111] font-semibold shadow-xs'
                        : 'text-[#787774] hover:text-[#111111]'
                    }`}
                  >
                    Người dùng
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('admin');
                      setErrorMsg(null);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-mono transition-all ${
                      authMode === 'admin'
                        ? 'bg-white text-[#111111] font-semibold shadow-xs'
                        : 'text-[#787774] hover:text-[#111111]'
                    }`}
                  >
                    Quản trị
                  </button>
                </div>
              </div>

              {/* 2. Title & Description (Fixed height of 72px to prevent pushing content) */}
              <div className="h-[72px] flex flex-col justify-start shrink-0">
                <h2 className="text-2xl font-serif font-bold text-[#111111] leading-tight">
                  {authMode === 'admin' ? 'Đăng nhập Quản trị viên' : t('auth.signInTitle', 'Đăng nhập vào Vitaezy')}
                </h2>
                <p className="text-xs text-[#787774] mt-1.5 leading-relaxed line-clamp-2">
                  {authMode === 'admin'
                    ? 'Đăng nhập với tài khoản Admin để giám sát và quản lý người dùng.'
                    : t('auth.signInDesc', 'Tạo dựng hồ sơ CV & Portfolio chuyên nghiệp trong vài phút.')}
                </p>
              </div>

              {/* 3. Error slot (Fixed height 32px or reserved space to prevent vertical jump) */}
              <div className="h-8 flex items-center shrink-0">
                {errorMsg && (
                  <div className="w-full px-2.5 py-1.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex items-center gap-2 text-[11px] text-[#991B1B] animate-in fade-in duration-150">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{errorMsg}</span>
                  </div>
                )}
              </div>

              {/* 4. Form / Actions Container (Exact fixed height of 215px for BOTH modes) */}
              <div className="h-[215px] flex flex-col justify-start shrink-0">
                {authMode === 'admin' ? (
                  /* ADMIN FORM */
                  <form onSubmit={handleAdminSubmit} className="space-y-3.5 h-full flex flex-col justify-between">
                    <div>
                      <label className="block text-[11px] font-mono text-[#787774] mb-1">
                        Tên đăng nhập / Số điện thoại
                      </label>
                      <div className="relative">
                        <UserIcon className="w-3.5 h-3.5 text-[#787774] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="admin hoặc email..."
                          className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-[#EAEAEA] bg-[#FBFBFA] focus:bg-white focus:outline-none focus:border-[#111111] transition-colors"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-[#787774] mb-1">
                        Mật khẩu quản trị
                      </label>
                      <div className="relative">
                        <Lock className="w-3.5 h-3.5 text-[#787774] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-[#EAEAEA] bg-[#FBFBFA] focus:bg-white focus:outline-none focus:border-[#111111] transition-colors"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#111111] text-white hover:bg-[#2A2A2A] active:scale-[0.99] disabled:opacity-60 transition-all text-xs font-medium flex items-center justify-center gap-2 shadow-sm mt-1"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Đang xác thực...</span>
                        </>
                      ) : (
                        <>
                          <Shield className="w-3.5 h-3.5" />
                          <span>Đăng nhập Quản trị viên</span>
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  /* OAUTH BUTTONS (Centered vertically in the 215px container with subtle divider) */
                  <div className="h-full flex flex-col justify-center space-y-3">
                    {/* GitHub */}
                    <button
                      type="button"
                      onClick={handleGithubLogin}
                      className="w-full group py-2.5 px-4 rounded-xl bg-[#111111] text-white hover:bg-[#2A2A2A] active:scale-[0.99] transition-all text-xs font-medium flex items-center justify-center gap-2.5 shadow-sm"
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
                      className="w-full group py-2.5 px-4 rounded-xl border border-[#EAEAEA] bg-white text-[#111111] hover:bg-[#F7F6F3] active:scale-[0.99] transition-all text-xs font-medium flex items-center justify-center gap-2.5 shadow-sm"
                    >
                      <svg className="w-4 h-4 shrink-0 group-hover:scale-105 transition-transform" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                      <span>{t('auth.googleLogin', 'Tiếp tục với Google')}</span>
                    </button>

                    <div className="pt-2 text-center">
                      <span className="text-[10px] font-mono text-[#A0A09E] uppercase tracking-wider">
                        Không yêu cầu nhập mật khẩu
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* 5. Security Notice Banner (Fixed height of 56px) */}
              <div className="rounded-xl bg-[#FBFBFA] border border-[#EAEAEA] p-3 flex items-start gap-2.5 h-[56px] shrink-0 text-left">
                <ShieldCheck className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                <p className="text-[11px] text-[#787774] leading-relaxed line-clamp-2">
                  {authMode === 'admin'
                    ? 'Khu vực quản trị hệ thống. Mọi hành vi truy cập đều được ghi log bảo mật.'
                    : t('auth.securityNote', 'Xác thực bảo mật OAuth 2.0. Không bao giờ lưu trữ mật khẩu.')}
                </p>
              </div>

              {/* 6. Terms and conditions (Fixed height 32px) */}
              <div className="h-8 flex items-center justify-center shrink-0">
                <p className="text-[11px] text-[#8C8B88] text-center leading-relaxed">
                  {t('auth.termsAgree', 'Bằng việc tiếp tục, bạn đồng ý với Điều khoản dịch vụ và Chính sách quyền riêng tư.')}
                </p>
              </div>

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
