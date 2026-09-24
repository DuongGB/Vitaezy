import React from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';
import { Briefcase, Building2, Calendar, GitCommit } from 'lucide-react';
import { FormattedDescription } from '../FormattedDescription';
import { PortfolioArchetype } from './PortfolioHero';

export interface PortfolioExperienceProps {
  section?: Section;
  archetype?: PortfolioArchetype;
  primaryColor?: string;
  isDarkMode?: boolean;
}

export const PortfolioExperience: React.FC<PortfolioExperienceProps> = ({
  section,
  archetype = 'minimalist-pro',
  primaryColor = '#2563eb',
  isDarkMode = false,
}) => {
  const { t } = useTranslation();

  const items = (section?.content?.items as any[]) || [];
  if (items.length === 0) return null;

  const isTerminal = archetype === 'developer-dark';

  return (
    <section id="experience" className="py-16 sm:py-24 border-b border-inherit">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12 space-y-3">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider font-mono"
            style={{
              backgroundColor: isDarkMode ? 'rgba(56, 189, 248, 0.1)' : 'rgba(37, 99, 235, 0.08)',
              color: primaryColor,
            }}
          >
            {isTerminal ? <GitCommit size={13} /> : <Briefcase size={13} />}
            <span>{section?.title || t('portfolio.web.experience', 'Kinh nghiệm làm việc')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-heading">
            {t('portfolio.web.experienceHeading', 'Hành trình Sự nghiệp & Tác động')}
          </h2>

          <p className="text-base sm:text-lg opacity-75 max-w-2xl">
            {t('portfolio.web.experienceSubheading', 'Các vị trí kỹ thuật và lãnh đạo kiến trúc đã đảm nhiệm qua từng giai đoạn phát triển.')}
          </p>
        </div>

        {/* Timeline Container */}
        <div className="relative pl-6 sm:pl-8 space-y-10 before:absolute before:left-2 sm:before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-primary/25">
          {items.map((item, idx) => {
            const duration = item.duration || (item.startDate ? `${item.startDate} - ${item.endDate || t('common.present', 'Hiện tại')}` : '');
            
            return (
              <div key={item.id || idx} className="relative group">
                {/* Timeline Node Dot */}
                <div
                  className="absolute -left-6 sm:-left-8 top-1.5 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 bg-primary shadow-xs ring-4 ring-primary/20 transition-transform group-hover:scale-125"
                  style={{ backgroundColor: primaryColor }}
                />

                {/* Content Box */}
                <div className={`p-6 sm:p-7 rounded-2xl border transition-all ${
                  isTerminal
                    ? 'bg-[#0B0F19] border-slate-800 text-slate-100 hover:border-slate-700'
                    : isDarkMode
                    ? 'bg-slate-900/70 border-slate-800 text-slate-100 backdrop-blur-sm hover:border-slate-700'
                    : 'bg-white border-slate-200/90 text-slate-900 hover:shadow-md'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold tracking-tight">
                        {item.role || item.position || item.title}
                      </h3>
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-primary mt-0.5">
                        <Building2 size={14} className="shrink-0" />
                        <span>{item.company || item.organization}</span>
                      </div>
                    </div>

                    {duration && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono font-medium shrink-0 self-start sm:self-center bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                        <Calendar size={11} />
                        <span>{duration}</span>
                      </span>
                    )}
                  </div>

                  {/* Body description */}
                  <div className="text-sm leading-relaxed opacity-85 mt-3 font-sans">
                    <FormattedDescription text={item.description || item.summary || ''} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
