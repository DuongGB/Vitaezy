import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../features/auth/stores/authStore';
import { authApi } from '../features/auth/api/authApi';
import { createCv, addSection } from '../features/cv/api/cvApi';
import { portfolioApi } from '../features/portfolio/api/portfolioApi';
import { notify } from '@/shared/lib/notify';
import { LoadingSpinner } from '../shared/ui/LoadingSpinner';
import { queryClient } from '../shared/api/queryClient';

/**
 * OAuth2 callback page.
 * Receives a short-lived auth code (NOT a JWT token) from the URL,
 * exchanges it for an access token via secure POST request,
 * stores token in memory, and auto-migrates guest draft if pending.
 */
export const CallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [error, setError] = useState<string | null>(null);
  const exchangeAttemptedRef = useRef(false);

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code');
      
      if (!code) {
        setError('Không tìm thấy mã xác thực (authorization code) trong URL callback.');
        return;
      }

      // Guard against React 18 StrictMode double-mount or re-renders
      if (exchangeAttemptedRef.current) {
        return;
      }
      exchangeAttemptedRef.current = true;

      try {
        // Exchange the auth code for an access token
        const tokenResponse = await authApi.exchangeCode(code);
        
        // Store access token in memory (Zustand state)
        useAuthStore.getState().setAccessToken(tokenResponse.accessToken);
        
        // Fetch user profile with the new access token
        const user = await authApi.getCurrentUser();

        // Seed query cache so useAuth's useQuery does not trigger redundant /v1/auth/me call
        queryClient.setQueryData(['currentUser'], user);
        setAuth(user, tokenResponse.accessToken);

        // CHECK IF THERE IS AN EXPLICIT REQUEST TO MIGRATE GUEST DRAFT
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

              // Clear draft after successful migration
              localStorage.removeItem('vitaezy_guest_cv_draft');
              navigate(`/cvs/${newCvId}/edit`, { replace: true });
              return;
            }
          } catch (migrateErr) {
            console.warn('Lỗi khi tự động di chuyển bản nháp:', migrateErr);
          }
        }

        // CHECK IF THERE IS AN EXPLICIT REQUEST TO MIGRATE GUEST PORTFOLIO DRAFT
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
                // In case of slug conflict, append random suffix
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
        // Check if there was a saved redirect destination before OAuth
        const returnUrl = sessionStorage.getItem('vitaezy_auth_redirect');
        if (returnUrl) {
          sessionStorage.removeItem('vitaezy_auth_redirect');
          if (returnUrl !== '/login') {
            navigate(returnUrl, { replace: true });
            return;
          }
        }

        // Role-based routing: Admin -> /admin/users, Regular User -> Homepage /
        if (user.role === 'ADMIN') {
          navigate('/admin/users', { replace: true });
          return;
        }

        navigate('/', { replace: true });
      } catch (err) {
        console.error('Failed to exchange auth code:', err);
        setError('Đăng nhập thất bại. Vui lòng thử đăng nhập lại.');
      }
    };

    handleCallback();
  }, [searchParams, navigate, setAuth]);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 text-center max-w-sm w-full">
          <p className="text-red-600 mb-4 text-sm font-medium">{error}</p>
          <button 
            onClick={() => navigate('/login', { replace: true })}
            className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            Quay lại Đăng nhập
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
      <LoadingSpinner size="lg" className="text-blue-600 mb-4" />
      <p className="text-gray-600 text-sm font-medium">Đang hoàn tất đăng nhập và đồng bộ dữ liệu...</p>
    </div>
  );
};
