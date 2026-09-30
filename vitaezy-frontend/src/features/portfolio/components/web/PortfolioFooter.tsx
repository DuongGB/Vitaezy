import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Mail, 
  Copy, 
  Check, 
  Globe, 
  ArrowUp, 
  Heart
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import { sanitizeUrl } from '../../utils/themeUtils';
import { PortfolioEditableText } from './PortfolioEditableText';
import { usePortfolioEditor } from '../../context/PortfolioEditorContext';

export interface PortfolioFooterProps {
  candidateName: string;
  candidateEmail?: string;
  candidatePhone?: string;
  socialLinks?: {
    github?: string;
    linkedin?: string;
    website?: string;
    twitter?: string;
  };
  primaryColor?: string;
  isDarkMode?: boolean;
}

export const PortfolioFooter: React.FC<PortfolioFooterProps> = ({
  candidateName,
  candidateEmail = 'contact@vitaezy.io',
  socialLinks,
  primaryColor = '#2563eb',
  isDarkMode = false,
}) => {
  const { t } = useTranslation();
  const { customTexts } = usePortfolioEditor();
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  const effectiveEmail = customTexts['contact_email'] || candidateEmail || 'contact@vitaezy.io';

  const triggerCopySuccess = () => {
    setCopied(true);
    if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    copyTimeoutRef.current = setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyEmail = () => {
    if (!effectiveEmail) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(effectiveEmail).then(() => {
          triggerCopySuccess();
        }).catch(() => {
          fallbackCopy();
        });
      } else {
        fallbackCopy();
      }
    } catch {
      fallbackCopy();
    }
  };

  const fallbackCopy = () => {
    const textArea = document.createElement('textarea');
    textArea.value = effectiveEmail;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      triggerCopySuccess();
    } catch (err) {
      console.error('Failed to copy', err);
    }
    document.body.removeChild(textArea);
  };

  const footerRef = useRef<HTMLElement>(null);

  const scrollToTop = () => {
    const win = footerRef.current?.ownerDocument?.defaultView || window;
    win.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer ref={footerRef} id="contact" role="contentinfo" className="py-20 sm:py-28 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Contact CTA Card */}
        <div className={`rounded-3xl border p-8 sm:p-14 text-center max-w-4xl mx-auto relative overflow-hidden transition-all ${
          isDarkMode
            ? 'bg-gradient-to-b from-slate-900 to-[#080C14] border-slate-800 shadow-2xl'
            : 'bg-gradient-to-b from-white to-slate-50 border-slate-200 shadow-xl'
        }`}>
          {/* Subtle glow circle */}
          <div 
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none"
            style={{ backgroundColor: primaryColor }}
          />

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4 font-heading">
            <PortfolioEditableText
              textKey="footer_heading"
              defaultVi="Hãy cùng nhau kiến tạo những sản phẩm tuyệt vời"
              defaultEn="Let's build extraordinary products together"
            />
          </h2>

          <div className="text-base sm:text-lg opacity-80 max-w-xl mx-auto mb-8 font-sans">
            <PortfolioEditableText
              textKey="footer_desc"
              defaultVi="Tôi luôn sẵn sàng thảo luận về các kiến trúc hệ thống mới, cơ hội cố vấn kỹ thuật hoặc gia nhập đội ngũ dẫn dắt."
              defaultEn="Always open to discussing system architectures, technical advisory, or joining impactful teams."
              as="p"
              multiline
            />
          </div>

          {/* Action Row: Email copy & Send */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
            <div className={`w-full sm:w-auto flex-1 flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm font-mono ${
              isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
            }`}>
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Mail size={15} className="text-primary shrink-0" style={{ color: primaryColor }} />
                <PortfolioEditableText
                  textKey="contact_email"
                  defaultVi={candidateEmail || "contact@vitaezy.io"}
                  defaultEn={candidateEmail || "contact@vitaezy.io"}
                  className="font-mono text-xs sm:text-sm truncate select-text"
                  title="Nhấp để chỉnh sửa địa chỉ Email liên hệ"
                />
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-slate-400 hover:text-primary cursor-pointer shrink-0"
                title={copied ? t('common.copied', 'Đã sao chép') : t('common.copy', 'Sao chép email')}
                aria-label="Copy email"
              >
                {copied ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
              </button>
            </div>

            <a
              href={`mailto:${effectiveEmail}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-white shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              <PortfolioEditableText
                textKey="footer_btn_email"
                defaultVi="Gửi Email"
                defaultEn="Send Email"
              />
            </a>
          </div>

          {copied && (
            <p className="text-xs text-emerald-500 mt-2 font-medium animate-in fade-in">
              ✓ {t('portfolio.web.copiedEmailSuccess', 'Đã sao chép địa chỉ email vào clipboard!')}
            </p>
          )}

          {/* Social Profiles */}
          <div className="flex items-center justify-center gap-4 mt-8 pt-8 border-t border-inherit/40">
            {sanitizeUrl(socialLinks?.github) && (
              <a
                href={sanitizeUrl(socialLinks?.github)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl border border-inherit/60 hover:text-primary hover:scale-110 transition-all text-slate-400"
                aria-label="GitHub"
              >
                <GithubIcon size={18} />
              </a>
            )}
            {sanitizeUrl(socialLinks?.linkedin) && (
              <a
                href={sanitizeUrl(socialLinks?.linkedin)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl border border-inherit/60 hover:text-primary hover:scale-110 transition-all text-slate-400"
                aria-label="LinkedIn"
              >
                <LinkedinIcon size={18} />
              </a>
            )}
            {sanitizeUrl(socialLinks?.website) && (
              <a
                href={sanitizeUrl(socialLinks?.website)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl border border-inherit/60 hover:text-primary hover:scale-110 transition-all text-slate-400"
                aria-label="Website"
              >
                <Globe size={18} />
              </a>
            )}
          </div>
        </div>

        {/* Bottom Bar: Copyright & Back to top */}
        <div className="mt-16 pt-8 border-t border-inherit/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs opacity-70">
          <div>
            © {new Date().getFullYear()} {candidateName}. All rights reserved.
          </div>

          <div className="flex items-center gap-1">
            <span>Powered by</span>
            <span className="font-bold text-primary" style={{ color: primaryColor }}>Vitaezy Platform</span>
            <Heart size={11} className="text-rose-500 fill-rose-500 ml-0.5" />
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-1.5 hover:opacity-100 hover:text-primary transition-colors cursor-pointer"
          >
            <PortfolioEditableText
              textKey="footer_back_to_top"
              defaultVi="Về đầu trang"
              defaultEn="Back to top"
            />
            <ArrowUp size={13} />
          </button>
        </div>

      </div>
    </footer>
  );
};
