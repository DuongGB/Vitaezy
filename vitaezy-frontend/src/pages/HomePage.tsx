import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../features/auth/hooks/useAuth';
import { GuestCvStudio } from '../features/cv/components/GuestCvStudio';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowUpRight, 
  UploadCloud, 
  Sparkles, 
  ShieldCheck, 
  FileText
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const scrollToStudio = () => {
    const el = document.getElementById('cv-studio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#111111]">
      {/* HERO SECTION (Editorial Luxury & Macro-Whitespace) */}
      <section className="relative pt-24 pb-16 lg:pt-32 lg:pb-24 border-b border-[#EAEAEA] no-print">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 text-center space-y-8">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] font-mono text-[#787774] bg-[#F7F6F3] border border-[#EAEAEA]">
            <span>{t('home.eyebrow', 'Editorial Workspace & Document Architect')}</span>
          </div>

          {/* Editorial Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif tracking-tight text-[#111111] leading-[1.08] max-w-4xl mx-auto">
            {t('home.headline', 'Hồ sơ CV & Portfolio tinh tế,')} <br />
            <span className="italic font-normal text-[#555555]">{t('home.headlineSub', 'tự do tùy biến như Word.')}</span>
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-[#787774] max-w-2xl mx-auto font-sans leading-relaxed font-normal">
            {t('home.subtitle', 'Trải nghiệm soạn thảo trực tiếp trên khổ giấy A4 chuẩn Microsoft Word. Đồng bộ từ GitHub, tệp CV cũ, tinh chỉnh theo 4 ngành nghề và vượt qua bộ lọc ATS bằng trợ lý AI.')}
          </p>

          {/* Nested CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={scrollToStudio}
              className="group pl-5 pr-2 py-2 rounded-full bg-[#111111] text-white text-xs font-medium hover:bg-[#2C2C2C] transition-all flex items-center gap-3"
            >
              <span>{t('home.ctaStart', 'Soạn thảo ngay trên khổ A4')}</span>
              <span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center group-hover:scale-105 transition-transform">
                <ArrowUpRight className="w-3.5 h-3.5 text-white" />
              </span>
            </button>

            {isAuthenticated ? (
              <button
                onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 rounded-full border border-[#EAEAEA] bg-white text-xs font-medium text-[#111111] hover:bg-[#F7F6F3] transition-colors"
              >
                {t('home.ctaDashboard', 'Bảng điều khiển của tôi')}
              </button>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="px-5 py-2.5 rounded-full border border-[#EAEAEA] bg-white text-xs font-medium text-[#111111] hover:bg-[#F7F6F3] transition-colors"
              >
                {t('home.ctaLogin', 'Đăng nhập tài khoản')}
              </button>
            )}
          </div>

          {/* Sector Archetypes Bar */}
          <div className="pt-10 flex flex-wrap items-center justify-center gap-6 text-xs font-mono text-[#787774] border-t border-[#EAEAEA]">
            <span>{t('home.sectors.tech', '[ 01. Tech & Systems ]')}</span>
            <span>{t('home.sectors.creative', '[ 02. Creative & Visual ]')}</span>
            <span>{t('home.sectors.business', '[ 03. Business & Strategy ]')}</span>
            <span>{t('home.sectors.academic', '[ 04. Academic & Research ]')}</span>
          </div>
        </div>
      </section>

      {/* WORD DOCUMENT STUDIO SECTION */}
      <section className="py-12 print:py-0">
        <div className="max-w-6xl mx-auto px-4 text-center mb-6 no-print">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider text-[#787774] bg-[#F7F6F3] border border-[#EAEAEA] mb-2">
            <FileText className="w-3 h-3 text-[#111111]" /> {t('home.studioBadge', 'Trình soạn thảo văn bản Khổ A4')}
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#111111]">
            {t('home.studioHeading', 'Chỉnh sửa trực tiếp trên mặt giấy — Không rào cản')}
          </h2>
          <p className="text-xs text-[#787774] mt-1">
            {t('home.studioDesc', 'Nhấp chuột vào bất kỳ đoạn chữ nào để gõ sửa đổi • Thêm bớt khối thành phần theo ý muốn')}
          </p>
        </div>

        {/* Word Canvas Studio */}
        <GuestCvStudio />
      </section>

      {/* ARCHITECTURAL CAPABILITIES (Double-Bezel Nested Cards) */}
      <section className="py-24 border-t border-[#EAEAEA] bg-white no-print">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-[#787774]">
              Thiết kế dành cho sự chuẩn mực
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#111111]">
              Trải nghiệm tài liệu chuyên nghiệp & tối giản
            </h2>
          </div>

          {/* Double-Bezel Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Feature 1: Word-Like Flexibility */}
            <div className="p-1.5 rounded-[1.5rem] bg-[#F7F6F3] border border-[#EAEAEA]">
              <div className="bg-white rounded-[calc(1.5rem-0.375rem)] p-8 h-full flex flex-col justify-between space-y-4">
                <div className="w-9 h-9 rounded-lg bg-[#F7F6F3] border border-[#EAEAEA] flex items-center justify-center text-[#111111]">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#111111] mb-1.5">
                    Thao tác chuẩn mực như Microsoft Word
                  </h3>
                  <p className="text-xs text-[#787774] leading-relaxed">
                    Trang giấy A4 hiển thị trực quan cùng thước kẻ căn lề. Người dùng thoải mái chèn thêm các khối kỹ năng, kinh nghiệm hoặc tùy biến bố cục 1 cột / 2 cột theo nhu cầu.
                  </p>
                </div>
              </div>
            </div>

            {/* Feature 2: Multi-Source Import */}
            <div className="p-1.5 rounded-[1.5rem] bg-[#F7F6F3] border border-[#EAEAEA]">
              <div className="bg-white rounded-[calc(1.5rem-0.375rem)] p-8 h-full flex flex-col justify-between space-y-4">
                <div className="w-9 h-9 rounded-lg bg-[#F7F6F3] border border-[#EAEAEA] flex items-center justify-center text-[#111111]">
                  <UploadCloud className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#111111] mb-1.5">
                    Đồng bộ đa nguồn tự động
                  </h3>
                  <p className="text-xs text-[#787774] leading-relaxed">
                    Trích xuất repositories và tech stack từ GitHub, tóm tắt profile LinkedIn hoặc phân tích tài liệu PDF/Word cũ mà không cần nhập liệu thủ công.
                  </p>
                </div>
              </div>
            </div>

            {/* Feature 3: AI Assistant */}
            <div className="p-1.5 rounded-[1.5rem] bg-[#F7F6F3] border border-[#EAEAEA]">
              <div className="bg-white rounded-[calc(1.5rem-0.375rem)] p-8 h-full flex flex-col justify-between space-y-4">
                <div className="w-9 h-9 rounded-lg bg-[#F7F6F3] border border-[#EAEAEA] flex items-center justify-center text-[#111111]">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#111111] mb-1.5">
                    Trợ lý AI & Chuẩn hóa STAR
                  </h3>
                  <p className="text-xs text-[#787774] leading-relaxed">
                    Tái cấu trúc các gạch đầu dòng theo phương pháp STAR định lượng và phân tích so khớp độ tương thích với mô tả công việc (Job Description) để vượt qua bộ lọc ATS.
                  </p>
                </div>
              </div>
            </div>

            {/* Feature 4: Strict Save & Persistence */}
            <div className="p-1.5 rounded-[1.5rem] bg-[#F7F6F3] border border-[#EAEAEA]">
              <div className="bg-white rounded-[calc(1.5rem-0.375rem)] p-8 h-full flex flex-col justify-between space-y-4">
                <div className="w-9 h-9 rounded-lg bg-[#F7F6F3] border border-[#EAEAEA] flex items-center justify-center text-[#111111]">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#111111] mb-1.5">
                    Lưu trữ & Bảo mật Tài khoản
                  </h3>
                  <p className="text-xs text-[#787774] leading-relaxed">
                    Khách vãng lai thỏa sức sáng tạo và xem trước. Khi lưu bản nháp, hệ thống tự động yêu cầu xác thực và đồng bộ an toàn dữ liệu vào cơ sở dữ liệu tài khoản của bạn.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
