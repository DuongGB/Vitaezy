import React, { useRef } from 'react';
import { 
  Terminal, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  Code2, 
  Send 
} from 'lucide-react';
import { FormattedDescription } from '../FormattedDescription';
import { PortfolioEditableText } from './PortfolioEditableText';

export type PortfolioArchetype = 
  | 'developer-dark' 
  | 'minimalist-pro' 
  | 'creative-canvas' 
  | 'executive-brief' 
  | 'portfolio-showcase' 
  | 'corporate-classic';

export interface PortfolioHeroProps {
  archetype?: PortfolioArchetype;
  candidateName: string;
  candidatePosition: string;
  candidateBio?: string;
  userAvatar?: string | null;
  primaryColor?: string;
  secondaryColor?: string;
  isDarkMode?: boolean;
  metrics?: Array<{ label: string; value: string }>;
  onExploreClick?: () => void;
  onContactClick?: () => void;
  deviceMode?: 'desktop' | 'tablet' | 'mobile';
}

export const PortfolioHero: React.FC<PortfolioHeroProps> = ({
  archetype = 'minimalist-pro',
  candidateName,
  candidatePosition,
  candidateBio,
  userAvatar,
  primaryColor = '#2563eb',
  secondaryColor = '#06b6d4',
  isDarkMode = false,
  metrics,
  onExploreClick,
  onContactClick,
  deviceMode = 'desktop',
}) => {
  const heroRef = useRef<HTMLElement>(null);

  const handleExplore = () => {
    if (onExploreClick) {
      onExploreClick();
      return;
    }
    const doc = heroRef.current?.ownerDocument || document;
    const projectsElem = doc.getElementById('projects') || doc.getElementById('experience');
    if (projectsElem) {
      projectsElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleContact = () => {
    if (onContactClick) {
      onContactClick();
      return;
    }
    const doc = heroRef.current?.ownerDocument || document;
    const contactElem = doc.getElementById('contact');
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const monogram = candidateName
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'VZ';

  // =========================================================================
  // 1. DEVELOPER DARK ARCHETYPE (Terminal Console, Clean Hacker Aesthetic)
  // =========================================================================
  if (archetype === 'developer-dark') {
    return (
      <section id="about" className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 overflow-hidden border-b border-slate-800/80">
        {/* Subtle grid background */}
        <div 
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(${primaryColor} 1px, transparent 1px), linear-gradient(to right, ${primaryColor} 1px, transparent 1px)`,
            backgroundSize: '32px 32px',
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className={`grid ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'} gap-8 lg:gap-12 items-center`}>
            
            {/* Left Column: Developer Intro */}
            <div className={`${deviceMode === 'mobile' ? 'col-span-1' : 'lg:col-span-7'} space-y-6`}>
              {/* Status Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                <span className="w-2 h-2 rounded-full bg-emerald-400 -ml-4 inline-block" />
                <span className="text-slate-300">STATUS:</span>
                <PortfolioEditableText
                  textKey="hero_dev_status"
                  defaultVi="Sẵn sàng cho vai trò Tech Lead / Quản lý"
                  defaultEn="Available for Technical Leadership"
                  className="text-emerald-400 font-semibold"
                />
              </div>

              {/* Main Headline */}
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white font-heading">
                  Hi, I'm <span style={{ color: primaryColor }}>{candidateName}</span>
                </h1>
                <p className="text-xl sm:text-2xl font-semibold text-slate-300 flex items-center gap-2">
                  <span className="text-sky-400 font-mono">&gt;</span>
                  {candidatePosition}
                </p>
              </div>

              {/* Subtext / Bio */}
              <div className="text-base text-slate-400 leading-relaxed max-w-2xl font-sans">
                {candidateBio ? (
                  <FormattedDescription text={candidateBio} />
                ) : (
                  <PortfolioEditableText
                    textKey="hero_dev_bio_default"
                    defaultVi="Đam mê kiến trúc các hệ thống phân tán chịu tải cao, áp dụng các nguyên lý Clean Code và giải pháp đám mây linh hoạt để giải quyết bài toán thực tế."
                    defaultEn="Passionate about architecting high-concurrency distributed systems, clean code principles, and scalable cloud solutions that solve real-world problems."
                    as="p"
                    multiline
                  />
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleExplore}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-mono text-sm font-bold text-slate-900 shadow-lg shadow-sky-500/20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Code2 size={16} />
                  <PortfolioEditableText
                    textKey="hero_dev_btn_explore"
                    defaultVi="[Khám phá Dự án]"
                    defaultEn="[Explore Projects]"
                  />
                </button>

                <button
                  type="button"
                  onClick={handleContact}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-mono text-sm font-medium text-slate-300 bg-slate-900/80 border border-slate-800 hover:border-slate-700 hover:text-white transition-all cursor-pointer"
                >
                  <Send size={15} />
                  <PortfolioEditableText
                    textKey="hero_dev_btn_contact"
                    defaultVi="$ lien-he --khoi-tao"
                    defaultEn="$ contact --init"
                  />
                </button>
              </div>
            </div>

            {/* Right Column: Terminal Window Mockup */}
            <div className={`${deviceMode === 'mobile' ? 'col-span-1' : 'lg:col-span-5'}`}>
              <div className="bg-[#0B0F19] rounded-2xl border border-slate-800/90 shadow-2xl overflow-hidden font-mono text-xs sm:text-sm text-slate-200">
                {/* Window Chrome */}
                <div className="bg-[#131B2E] px-4 py-2.5 border-b border-slate-800 flex items-center justify-between select-none">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#EF4444] inline-block" />
                    <span className="w-3 h-3 rounded-full bg-[#F59E0B] inline-block" />
                    <span className="w-3 h-3 rounded-full bg-[#10B981] inline-block" />
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Terminal size={12} style={{ color: primaryColor }} />
                    <span>terminal@vitaezy-session</span>
                  </div>
                </div>

                {/* Terminal Content */}
                <div className="p-4 sm:p-5 space-y-3 bg-[#080C14]/90">
                  <div>
                    <span className="text-emerald-400 font-bold">$ whoami</span>
                    <div className="text-slate-300 font-semibold mt-0.5">{candidateName}</div>
                  </div>

                  <div>
                    <span className="text-emerald-400 font-bold">$ cat stack.config.json</span>
                    <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 text-[11px] text-sky-300 mt-1 leading-relaxed">
                      &#123;<br />
                      &nbsp;&nbsp;"role": "{candidatePosition}",<br />
                      &nbsp;&nbsp;"focus": ["System Architecture", "Scalability", "High Concurrency"],<br />
                      &nbsp;&nbsp;"deploy": "Production Ready"<br />
                      &#125;
                    </div>
                  </div>

                  <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-800/60">
                    <span>uptime: 99.99%</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 size={11} /> healthy
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 2. CREATIVE CANVAS ARCHETYPE (Bento Studio, High Visual Vibrancy)
  // =========================================================================
  if (archetype === 'creative-canvas') {
    return (
      <section id="about" className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`grid ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'} gap-6`}>
            
            {/* Bento Cell 1: Main Intro & Avatar (Spans 8 cols) */}
            <div className={`${deviceMode === 'mobile' ? 'col-span-1' : 'md:col-span-8'} p-6 sm:p-10 rounded-3xl border transition-all ${
              isDarkMode 
                ? 'bg-slate-900/60 border-slate-800 backdrop-blur-md' 
                : 'bg-white border-slate-200 shadow-sm'
            }`}>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-6">
                {userAvatar ? (
                  <img
                    src={userAvatar}
                    alt={candidateName}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-4 ring-primary/20 shadow-md shrink-0"
                  />
                ) : (
                  <div
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center font-bold text-2xl text-white shadow-md shrink-0"
                    style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
                  >
                    {monogram}
                  </div>
                )}
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-primary bg-primary/10 mb-2">
                    <Sparkles size={12} />
                    <PortfolioEditableText
                      textKey="hero_creative_badge"
                      defaultVi="Kỹ sư Sáng tạo & Kiến tạo Giải pháp"
                      defaultEn="Creative Engineer & Problem Solver"
                    />
                  </div>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight font-heading">
                    {candidateName}
                  </h1>
                  <p className="text-base sm:text-lg font-medium opacity-80 mt-1" style={{ color: secondaryColor }}>
                    {candidatePosition}
                  </p>
                </div>
              </div>

              {candidateBio && (
                <div className="text-sm sm:text-base opacity-80 leading-relaxed max-w-2xl mb-6">
                  <FormattedDescription text={candidateBio} />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleExplore}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  <PortfolioEditableText
                    textKey="hero_creative_explore"
                    defaultVi="Xem dự án sáng tạo"
                    defaultEn="Explore Creative Work"
                  />
                  <ArrowRight size={15} />
                </button>
                <button
                  type="button"
                  onClick={handleContact}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium border border-inherit hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <Send size={14} />
                  <PortfolioEditableText
                    textKey="hero_creative_contact"
                    defaultVi="Kết nối hợp tác"
                    defaultEn="Let's Collaborate"
                  />
                </button>
              </div>
            </div>

            {/* Bento Cell 2: Quick Highlights & Philosophy (Spans 4 cols) */}
            <div className={`${deviceMode === 'mobile' ? 'col-span-1' : 'md:col-span-4'} p-6 sm:p-8 rounded-3xl border flex flex-col justify-between ${
              isDarkMode 
                ? 'bg-slate-900/60 border-slate-800 backdrop-blur-md' 
                : 'bg-white border-slate-200 shadow-sm'
            }`}>
              <div>
                <PortfolioEditableText
                  textKey="hero_philosophy_title"
                  defaultVi="TRIẾT LÝ LÀM VIỆC"
                  defaultEn="PHILOSOPHY"
                  className="text-[11px] font-mono uppercase tracking-wider text-primary font-bold block mb-3"
                />
                <PortfolioEditableText
                  textKey="hero_philosophy_quote"
                  defaultVi='"Kết hợp kỷ luật kiến trúc hệ thống với trải nghiệm người dùng trực quan để tạo ra các sản phẩm mở rộng bền vững."'
                  defaultEn='"Blending architectural rigor with intuitive user experiences to create products that scale."'
                  as="p"
                  multiline
                  className="text-sm sm:text-base font-medium italic opacity-90 leading-relaxed block"
                />
              </div>

              <div className="pt-6 border-t border-inherit mt-6 space-y-3 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <PortfolioEditableText
                    textKey="hero_focus_label"
                    defaultVi="Trọng tâm"
                    defaultEn="Focus"
                    className="opacity-70"
                  />
                  <PortfolioEditableText
                    textKey="hero_focus_val"
                    defaultVi="Hệ thống Phân tán & Web"
                    defaultEn="Web & Distributed Systems"
                    className="font-semibold text-primary"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <PortfolioEditableText
                    textKey="hero_exp_label"
                    defaultVi="Kinh nghiệm"
                    defaultEn="Experience"
                    className="opacity-70"
                  />
                  <PortfolioEditableText
                    textKey="hero_exp_val"
                    defaultVi="Cấp độ Senior & Staff"
                    defaultEn="Senior & Staff Level"
                    className="font-semibold"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <PortfolioEditableText
                    textKey="hero_status_label"
                    defaultVi="Trạng thái"
                    defaultEn="Status"
                    className="opacity-70"
                  />
                  <span className="text-emerald-500 font-semibold flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                    <PortfolioEditableText
                      textKey="hero_status_val"
                      defaultVi="Đang sẵn sàng"
                      defaultEn="Active"
                    />
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 3. EXECUTIVE BRIEF ARCHETYPE (Leadership Numbers, HBR / Slate Authority)
  // =========================================================================
  if (archetype === 'executive-brief') {
    return (
      <section id="about" className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 mb-12">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-bold tracking-wider uppercase font-mono">
                <PortfolioEditableText
                  textKey="hero_exec_badge"
                  defaultVi="Hồ sơ Lãnh đạo"
                  defaultEn="Executive Profile"
                />
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-inherit font-heading">
                {candidateName}
              </h1>
              <h2 className="text-xl sm:text-2xl font-semibold" style={{ color: primaryColor }}>
                {candidatePosition}
              </h2>
              {candidateBio && (
                <div className="text-base opacity-85 leading-relaxed pt-2">
                  <FormattedDescription text={candidateBio} />
                </div>
              )}
            </div>

            {userAvatar && (
              <div className="shrink-0">
                <img
                  src={userAvatar}
                  alt={candidateName}
                  className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl object-cover border-2 border-inherit shadow-lg"
                />
              </div>
            )}
          </div>

          {/* Executive Impact Metrics Strip */}
          <div className={`grid ${deviceMode === 'mobile' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 md:grid-cols-4'} gap-4 p-6 rounded-2xl border ${
            isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            {(metrics && metrics.length > 0 ? metrics : [
              { value: '8+ Years', label: 'Engineering & Leadership', labelVi: 'Kỹ thuật & Quản lý lãnh đạo' },
              { value: '5M+ Daily', label: 'Core System Transactions', labelVi: 'Giao dịch lõi hàng ngày' },
              { value: '45% Latency', label: 'Optimization & Reduction', labelVi: 'Tối ưu & Giảm thiểu độ trễ' },
              { value: 'Production', label: 'Scale & High Availability', labelVi: 'Khả dụng & Quy mô Thực tế' },
            ]).map((m: any, idx) => (
              <div key={idx} className="p-2">
                <div className="text-2xl sm:text-3xl font-extrabold font-mono text-primary">
                  <PortfolioEditableText
                    textKey={`hero_metric_val_${idx}`}
                    defaultVi={m.value}
                    defaultEn={m.value}
                  />
                </div>
                <div className="text-xs opacity-70 mt-1 font-medium">
                  <PortfolioEditableText
                    textKey={`hero_metric_lbl_${idx}`}
                    defaultVi={m.labelVi || m.label}
                    defaultEn={m.label}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 4. MINIMALIST PRO ARCHETYPE (Default Modern Linear/Apple Editorial Style)
  // =========================================================================
  return (
    <section id="about" className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-inherit">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-6">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold tracking-wide border border-primary/20 bg-primary/5 text-primary">
            <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
            <PortfolioEditableText
              textKey="hero_min_badge"
              defaultVi="Sẵn sàng đón nhận cơ hội mới"
              defaultEn="Available for New Opportunities"
            />
          </div>

          {/* Headline (Max 2 lines per design-taste-frontend) */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-inherit font-heading leading-tight">
            {candidateName}
          </h1>

          <h2 className="text-xl sm:text-2xl font-semibold" style={{ color: primaryColor }}>
            {candidatePosition}
          </h2>

          {/* Subtext (Max 20 words / concise value proposition) */}
          <div className="text-base sm:text-lg opacity-80 leading-relaxed max-w-2xl font-sans">
            {candidateBio ? (
              <FormattedDescription text={candidateBio} />
            ) : (
              <PortfolioEditableText
                textKey="hero_min_subtext_default"
                defaultVi="Kỹ sư phần mềm Full-stack chuyên xây dựng các hệ thống phân tán chịu tải cao và kiến tạo trải nghiệm người dùng tinh tế với công nghệ hiện đại."
                defaultEn="Full-stack engineer crafting scalable distributed backends and refined user experiences with modern software architectures."
                as="p"
                multiline
              />
            )}
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-4">
            <button
              type="button"
              onClick={handleExplore}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              <PortfolioEditableText
                textKey="hero_min_btn_explore"
                defaultVi="Xem các dự án"
                defaultEn="View Projects"
              />
              <ArrowRight size={15} />
            </button>

            <button
              type="button"
              onClick={handleContact}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium border border-inherit hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Send size={14} />
              <PortfolioEditableText
                textKey="hero_min_btn_contact"
                defaultVi="Liên hệ hợp tác"
                defaultEn="Contact Me"
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
