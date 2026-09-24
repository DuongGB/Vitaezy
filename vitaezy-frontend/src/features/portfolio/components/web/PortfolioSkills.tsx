import React from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';
import { Cpu, CheckCircle } from 'lucide-react';
import { PortfolioArchetype } from './PortfolioHero';

export interface PortfolioSkillsProps {
  section?: Section;
  archetype?: PortfolioArchetype;
  primaryColor?: string;
  isDarkMode?: boolean;
  deviceMode?: 'desktop' | 'tablet' | 'mobile';
}

interface SkillGroup {
  category: string;
  level?: string;
  skills: string[];
}

export const PortfolioSkills: React.FC<PortfolioSkillsProps> = ({
  section,
  archetype = 'minimalist-pro',
  primaryColor = '#2563eb',
  isDarkMode = false,
  deviceMode = 'desktop',
}) => {
  const { t } = useTranslation();

  const rawItems = (section?.content?.items as any[]) || [];
  if (rawItems.length === 0) return null;

  // Group skills intelligently based on data structure
  const skillGroups: SkillGroup[] = [];

  rawItems.forEach((item) => {
    if (typeof item === 'string') {
      // Plain string
      const defaultGroup = skillGroups.find((g) => g.category === 'Core Skills');
      if (defaultGroup) {
        defaultGroup.skills.push(item);
      } else {
        skillGroups.push({ category: 'Core Skills', skills: [item] });
      }
    } else if (item && typeof item === 'object') {
      const categoryName = item.category || item.name || 'General';
      
      // If item has a description with comma-separated tech stack
      if (item.description && typeof item.description === 'string' && item.description.includes(',')) {
        const subSkills = item.description.split(',').map((s: string) => s.trim()).filter(Boolean);
        skillGroups.push({
          category: item.name || item.category || 'Tech Stack',
          level: item.level,
          skills: subSkills,
        });
      } else {
        // Group by category
        const existing = skillGroups.find((g) => g.category === categoryName);
        const skillName = item.name && item.name !== categoryName ? item.name : item.description || item.name;
        if (existing) {
          if (skillName && !existing.skills.includes(skillName)) {
            existing.skills.push(skillName);
          }
        } else {
          skillGroups.push({
            category: categoryName,
            level: item.level,
            skills: skillName ? [skillName] : [],
          });
        }
      }
    }
  });

  const isTerminal = archetype === 'developer-dark';

  return (
    <section id="skills" className="py-16 sm:py-24 border-b border-inherit">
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
            <Cpu size={13} />
            <span>{section?.title || t('portfolio.web.skills', 'Kỹ năng chuyên môn')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-heading">
            {t('portfolio.web.skillsHeading', 'Hệ sinh thái Năng lực & Công nghệ')}
          </h2>

          <p className="text-base sm:text-lg opacity-75 max-w-2xl">
            {t('portfolio.web.skillsSubheading', 'Các ngôn ngữ, frameworks, công cụ điều phối và cơ sở hạ tầng đám mây chuyên sâu.')}
          </p>
        </div>

        {/* Skills Bento Matrix */}
        <div className={`grid ${
          deviceMode === 'mobile'
            ? 'grid-cols-1'
            : deviceMode === 'tablet'
            ? 'grid-cols-1 md:grid-cols-2'
            : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        } gap-6`}>
          {skillGroups.map((group, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-2xl border transition-all duration-200 hover:-translate-y-1 ${
                isTerminal
                  ? 'bg-[#0B0F19] border-slate-800 text-slate-100 hover:border-sky-500/40'
                  : isDarkMode
                  ? 'bg-slate-900/70 border-slate-800 text-slate-100 backdrop-blur-sm hover:border-slate-700'
                  : 'bg-white border-slate-200/90 text-slate-900 hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-inherit/40">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <CheckCircle size={15} className="text-primary shrink-0" style={{ color: primaryColor }} />
                  <span>{group.category}</span>
                </h3>

                {group.level && (
                  <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary shrink-0">
                    {group.level}
                  </span>
                )}
              </div>

              {/* Skill Pills */}
              <div className="flex flex-wrap gap-2">
                {group.skills.map((skill, sIdx) => (
                  <span
                    key={sIdx}
                    className={`text-xs font-medium px-2.5 py-1 rounded-lg transition-colors ${
                      isTerminal
                        ? 'bg-slate-900 text-sky-300 border border-slate-800 hover:border-sky-500/40'
                        : isDarkMode
                        ? 'bg-slate-800 text-slate-200 border border-slate-700/60'
                        : 'bg-slate-100 text-slate-700 border border-slate-200/80 hover:bg-slate-200'
                    }`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
