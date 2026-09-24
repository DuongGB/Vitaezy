import React from 'react';
import { useTranslation } from 'react-i18next';
import { Lock, ShieldCheck, CheckCircle2, X } from 'lucide-react';

interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  cvTitle: string;
}

export const AuthPromptModal: React.FC<AuthPromptModalProps> = ({
  isOpen,
  onClose,
  cvTitle,
}) => {
  const { t } = useTranslation();

  if (!isOpen) return null;

  const backendBaseUrl = import.meta.env.VITE_BACKEND_URL || '';

  const handleGithubLogin = () => {
    sessionStorage.setItem('vitaezy_migrate_guest_draft', 'true');
    window.location.href = `${backendBaseUrl}/oauth2/authorization/github`;
  };

  const handleGoogleLogin = () => {
    sessionStorage.setItem('vitaezy_migrate_guest_draft', 'true');
    window.location.href = `${backendBaseUrl}/oauth2/authorization/google`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-[#EAEAEA] transition-all p-8 relative text-[#111111]">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#787774] hover:text-[#111111] p-1.5 rounded-full hover:bg-[#F7F6F3] transition-colors"
          title={t('common.close', 'Đóng')}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-5">
          {/* Minimalist Lock Badge */}
          <div className="mx-auto w-12 h-12 rounded-full bg-[#F7F6F3] border border-[#EAEAEA] text-[#111111] flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>

          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-[#787774]">
              {t('authModal.badge', 'Yêu cầu Xác thực')}
            </span>
            <h3 className="text-xl font-serif font-bold text-[#111111] mt-1">
              {t('authModal.title', 'Đăng nhập để lưu vào Tài khoản')}
            </h3>
            <p className="text-xs text-[#787774] mt-2 leading-relaxed">
              {t('authModal.desc', {
                title: cvTitle || t('authModal.defaultCvTitle', 'Hồ sơ CV của bạn'),
                defaultValue: `Bản CV "${cvTitle || 'Hồ sơ CV của bạn'}" đã được lưu tạm trên trình duyệt. Hãy đăng nhập để lưu trữ vĩnh viễn và đồng bộ đa thiết bị.`
              })}
            </p>
          </div>

          {/* Minimalist checklist */}
          <div className="bg-[#FBFBFA] rounded-xl p-4 text-left text-xs space-y-2.5 border border-[#EAEAEA]">
            <div className="font-semibold text-[#111111] flex items-center gap-1.5 font-mono text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#111111]" /> {t('authModal.checklistTitle', 'Quyền lợi tài khoản Vitaezy:')}
            </div>
            <div className="flex items-center gap-2 text-[#555555]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#111111] shrink-0" />
              <span>{t('authModal.benefitCloud', 'Lưu trữ đám mây an toàn và xuất PDF không giới hạn')}</span>
            </div>
            <div className="flex items-center gap-2 text-[#555555]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#111111] shrink-0" />
              <span>{t('authModal.benefitVersions', 'Quản lý nhiều phiên bản CV theo từng vị trí ứng tuyển')}</span>
            </div>
            <div className="flex items-center gap-2 text-[#555555]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#111111] shrink-0" />
              <span>{t('authModal.benefitPortfolio', 'Kích hoạt đường link Portfolio trực tuyến chia sẻ nhà tuyển dụng')}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-2.5 pt-1">
            <button
              onClick={handleGithubLogin}
              className="w-full py-2.5 px-4 rounded-xl border border-[#EAEAEA] bg-[#111111] text-white hover:bg-[#2A2A2A] transition-colors text-xs font-medium flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
              <span>{t('authModal.btnGithub', 'Tiếp tục với GitHub')}</span>
            </button>

            <button
              onClick={handleGoogleLogin}
              className="w-full py-2.5 px-4 rounded-xl border border-[#EAEAEA] bg-white text-[#111111] hover:bg-[#F7F6F3] transition-colors text-xs font-medium flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              <span>{t('authModal.btnGoogle', 'Tiếp tục với Google')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
