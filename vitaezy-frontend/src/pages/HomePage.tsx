import React from 'react';
import { useAuth } from '../features/auth/hooks/useAuth';
import { GuestCvStudio } from '../features/cv/components/GuestCvStudio';
import { Button } from '../shared/ui/Button';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowRight, 
  UploadCloud, 
  Share2, 
  ShieldCheck,
  Code2,
  Palette,
  Briefcase,
  GraduationCap
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const scrollToStudio = () => {
    const el = document.getElementById('cv-studio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Announcement pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 shadow-sm animate-fadeIn">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Nền tảng CV & Portfolio Đa Ngành Tích hợp AI</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 tracking-tight leading-tight">
              Tạo CV & Portfolio chuyên nghiệp{' '}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                cho mọi ngành nghề
              </span>
            </h1>

            {/* Sub-headline */}
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed font-normal">
              Trải nghiệm ngay không cần đăng nhập. Tự động đồng bộ từ GitHub, LinkedIn hoặc tải lên CV cũ; 
              tối ưu hóa theo chuẩn ATS bằng trí tuệ nhân tạo và xuất bản Portfolio công khai chỉ trong vài phút.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Button
                size="lg"
                onClick={scrollToStudio}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg shadow-blue-500/25 flex items-center gap-2"
              >
                Bắt đầu Tạo Miễn Phí <ArrowRight className="w-4 h-4" />
              </Button>

              {isAuthenticated ? (
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('/dashboard')}
                  className="rounded-xl px-6 py-3 border-gray-300 font-semibold"
                >
                  Vào Dashboard của tôi
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('/login')}
                  className="rounded-xl px-6 py-3 border-gray-300 font-semibold"
                >
                  Đăng nhập / Đăng ký
                </Button>
              )}
            </div>

            {/* 4 Professions Badge Row */}
            <div className="pt-8 border-t border-gray-100 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-gray-600">
              <span className="flex items-center gap-1.5 font-medium">
                <Code2 className="w-4 h-4 text-blue-600" /> Tech & Engineering
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Palette className="w-4 h-4 text-pink-600" /> Creative & Design
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Briefcase className="w-4 h-4 text-teal-600" /> Business & Management
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <GraduationCap className="w-4 h-4 text-indigo-600" /> Academic & Research
              </span>
            </div>
          </div>
        </div>

        {/* Decorative background gradients */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-400/10 to-purple-400/10 blur-3xl -z-10 rounded-full pointer-events-none" />
      </section>

      {/* INSTANT CV BUILDER STUDIO (GUEST & INTERACTIVE) */}
      <GuestCvStudio />

      {/* CORE CAPABILITIES HIGHLIGHT SECTION */}
      <section className="py-16 bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Tất cả những gì bạn cần để chinh phục nhà tuyển dụng
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Thiết kế chuyên nghiệp, công nghệ AI thông minh và linh hoạt tuyệt đối.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-gray-50/70 border border-gray-100 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
                <UploadCloud className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-gray-900 mb-2">Import Đa Nguồn</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Tự động trích xuất từ GitHub Repositories, LinkedIn tóm tắt hoặc tải lên CV cũ dạng PDF/Word không mất thời gian gõ lại.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-gray-50/70 border border-gray-100 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-gray-900 mb-2">Trợ lý AI Thông minh</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Viết lại mô tả công việc theo phương pháp STAR định lượng và so khớp tức thì với Job Description (JD) vượt qua bộ lọc ATS.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-gray-50/70 border border-gray-100 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                <Share2 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-gray-900 mb-2">Xuất PDF & Public Link</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Xuất file PDF chuẩn in ấn A4, file JSON Resume quốc tế hoặc kích hoạt liên kết Portfolio công khai chỉ bằng 1 cú click.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-2xl bg-gray-50/70 border border-gray-100 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-gray-900 mb-2">Quản lý Đa Phiên bản</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Nhân bản và cá nhân hóa các phiên bản CV riêng biệt cho từng công ty và vị trí ứng tuyển mục tiêu dễ dàng.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
