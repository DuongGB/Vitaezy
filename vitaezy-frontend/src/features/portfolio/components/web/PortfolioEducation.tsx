import React from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';
import { GraduationCap, Award, Calendar } from 'lucide-react';
import { FormattedDescription } from '../FormattedDescription';

export interface PortfolioEducationProps {
  educationSection?: Section;
  certificationSection?: Section;
  primaryColor?: string;
  isDarkMode?: boolean;
  deviceMode?: 'desktop' | 'tablet' | 'mobile';
}

export const PortfolioEducation: React.FC<PortfolioEducationProps> = ({
  educationSection,
  certificationSection,
  primaryColor = '#2563eb',
  isDarkMode = false,
  deviceMode = 'desktop',
}) => {
  const { t } = useTranslation();

  const eduItems = (educationSection?.content?.items as any[]) || [];
  const certItems = (certificationSection?.content?.items as any[]) || [];

  if (eduItems.length === 0 && certItems.length === 0) return null;

  return (
    <section id="education" className="py-16 sm:py-24 border-b border-inherit">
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
            <GraduationCap size={14} />
            <span>{educationSection?.title || t('portfolio.web.education', 'Học vấn & Bằng cấp')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-heading">
            {t('portfolio.web.educationHeading', 'Nền tảng Học vấn & Chứng chỉ')}
          </h2>
        </div>

        {/* Education & Certifications Grid */}
        <div className={`grid ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-6 lg:gap-8`}>
          {eduItems.map((item, idx) => (
            <div
              key={item.id || idx}
              className={`p-6 sm:p-7 rounded-2xl border transition-all ${
                isDarkMode
                  ? 'bg-slate-900/70 border-slate-800 text-slate-100 backdrop-blur-sm'
                  : 'bg-white border-slate-200/90 text-slate-900 shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0" style={{ color: primaryColor }}>
                  <GraduationCap size={20} />
                </div>
                {(item.year || item.duration) && (
                  <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-1 shrink-0">
                    <Calendar size={11} />
                    <span>{item.year || item.duration}</span>
                  </span>
                )}
              </div>

              <h3 className="text-lg font-bold tracking-tight">
                {item.degree || item.major || item.title || t('portfolio.web.degree', 'Cử nhân')}
              </h3>

              <div className="text-sm font-semibold text-primary mt-1" style={{ color: primaryColor }}>
                {item.institution || item.school || item.university}
              </div>

              {item.score && (
                <div className="inline-block mt-2 text-xs font-medium px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {item.score}
                </div>
              )}

              {item.description && (
                <div className="text-xs opacity-75 mt-3 leading-relaxed">
                  <FormattedDescription text={item.description} />
                </div>
              )}
            </div>
          ))}

          {certItems.map((cert, cIdx) => (
            <div
              key={cert.id || cIdx}
              className={`p-6 sm:p-7 rounded-2xl border transition-all ${
                isDarkMode
                  ? 'bg-slate-900/70 border-slate-800 text-slate-100 backdrop-blur-sm'
                  : 'bg-white border-slate-200/90 text-slate-900 shadow-xs'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 shrink-0 w-fit mb-3">
                <Award size={20} />
              </div>
              <h3 className="text-lg font-bold tracking-tight">{cert.name || cert.title}</h3>
              <div className="text-sm font-medium text-slate-500 mt-1">{cert.issuer || cert.organization}</div>
              {cert.issueDate && <div className="text-xs font-mono opacity-70 mt-1">{cert.issueDate}</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
