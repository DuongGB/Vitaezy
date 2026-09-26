import React from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';
import { 
  FolderGit2, 
  ExternalLink, 
  Sparkles, 
  Layers, 
  Terminal,
  ArrowUpRight
} from 'lucide-react';
import { GithubIcon } from './SocialIcons';
import { FormattedDescription } from '../FormattedDescription';
import { PortfolioArchetype } from './PortfolioHero';
import { sanitizeUrl } from '../../utils/themeUtils';

export interface PortfolioProjectsProps {
  section?: Section;
  fallbackItems?: any[];
  archetype?: PortfolioArchetype;
  primaryColor?: string;
  secondaryColor?: string;
  isDarkMode?: boolean;
  deviceMode?: 'desktop' | 'tablet' | 'mobile';
}

export const PortfolioProjects: React.FC<PortfolioProjectsProps> = ({
  section,
  fallbackItems,
  archetype = 'minimalist-pro',
  primaryColor = '#2563eb',
  isDarkMode = false,
  deviceMode = 'desktop',
}) => {
  const { t } = useTranslation();

  const rawItems = (section?.content?.items as any[]) || fallbackItems || [];
  if (rawItems.length === 0) return null;

  // Extract technologies list from item if string or array
  const extractTechs = (item: any): string[] => {
    if (Array.isArray(item.technologies)) return item.technologies;
    if (typeof item.technologies === 'string') {
      return item.technologies.split(/[,•|]/).map((s: string) => s.trim()).filter(Boolean);
    }
    if (Array.isArray(item.skills)) return item.skills;
    if (typeof item.skills === 'string') {
      return item.skills.split(/[,•|]/).map((s: string) => s.trim()).filter(Boolean);
    }
    // Attempt to parse technologies from description keywords if missing
    const desc = item.description || '';
    const techKeywords = ['React', 'Spring Boot', 'Java', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'Kubernetes', 'AWS', 'Kafka', 'Redis', 'Python', 'Go', 'Next.js', 'TailwindCSS'];
    const matched = techKeywords.filter((k) => desc.toLowerCase().includes(k.toLowerCase()));
    return matched.slice(0, 5);
  };

  const isTerminal = archetype === 'developer-dark';
  const isCreative = archetype === 'creative-canvas';

  const cardBgClass = isTerminal
    ? 'bg-[#0B0F19] border-slate-800/90 text-slate-100 hover:border-sky-500/50 shadow-md'
    : isCreative
    ? isDarkMode
      ? 'bg-slate-900/70 border-white/10 text-white backdrop-blur-md hover:border-primary/40 shadow-sm'
      : 'bg-white border-slate-200/90 text-slate-900 hover:shadow-xl hover:border-primary/30 shadow-sm'
    : isDarkMode
    ? 'bg-slate-900/80 border-slate-800 text-slate-100 hover:border-slate-700'
    : 'bg-white border-slate-200/80 text-slate-900 hover:shadow-lg hover:border-slate-300';

  return (
    <section id="projects" className="py-16 sm:py-24 border-b border-inherit">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider font-mono"
            style={{
              backgroundColor: isDarkMode ? 'rgba(56, 189, 248, 0.1)' : 'rgba(37, 99, 235, 0.08)',
              color: primaryColor,
            }}
          >
            {isTerminal ? <Terminal size={12} /> : isCreative ? <Sparkles size={12} /> : <Layers size={12} />}
            <span>{section?.title || t('portfolio.web.featuredProjects', 'Dự án tiêu biểu')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-heading">
            {t('portfolio.web.projectsHeading', 'Sản phẩm & Kiến trúc Thực chiến')}
          </h2>

          <p className="text-base sm:text-lg opacity-75 max-w-2xl">
            {t('portfolio.web.projectsSubheading', 'Tổng hợp các giải pháp công nghệ, hệ thống phân tán và ứng dụng tiêu biểu đã triển khai thành công.')}
          </p>
        </div>

        {/* Projects Grid */}
        <div className={`grid ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-6 lg:gap-8`}>
          {rawItems.map((item, idx) => {
            const techs = extractTechs(item);
            const projectUrl = sanitizeUrl(item.link || item.url || item.demoUrl);
            const rawGithub = item.github || item.githubUrl || (projectUrl && projectUrl.includes('github.com') ? projectUrl : null);
            const githubUrl = sanitizeUrl(rawGithub);
            const liveUrl = githubUrl && projectUrl === githubUrl ? null : projectUrl;

            // Highlight first project in creative canvas as bento feature
            const isFeatured = isCreative && idx === 0 && rawItems.length > 2;

            return (
              <div
                key={item.id || idx}
                className={`rounded-2xl border p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 group hover:-translate-y-1 ${cardBgClass} ${
                  isFeatured ? (deviceMode === 'mobile' ? 'col-span-1' : 'md:col-span-2') : ''
                }`}
              >
                <div>
                  {/* Top Bar: Role badge & Links */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="p-2 rounded-xl bg-primary/10 text-primary">
                        <FolderGit2 size={18} />
                      </span>
                      {item.role && (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                          {item.role}
                        </span>
                      )}
                    </div>

                    {/* External Link buttons */}
                    <div className="flex items-center gap-2">
                      {githubUrl && (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
                          title="Source Code GitHub"
                          aria-label="GitHub Repository"
                        >
                          <GithubIcon size={16} />
                        </a>
                      )}
                      {liveUrl && (
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-white shadow-xs transition-all hover:scale-105"
                          style={{ backgroundColor: primaryColor }}
                          aria-label="Live Demo"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight size={13} />
                        </a>
                      )}
                      {!liveUrl && !githubUrl && projectUrl && (
                        <a
                          href={projectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl text-primary hover:bg-primary/10 transition-colors"
                          aria-label="Project Link"
                        >
                          <ExternalLink size={16} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Project Title */}
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2 group-hover:text-primary transition-colors">
                    {item.name || item.title}
                  </h3>

                  {/* Project Description */}
                  <div className="text-sm leading-relaxed opacity-80 mb-6 font-sans">
                    <FormattedDescription text={item.description || item.summary || ''} />
                  </div>
                </div>

                {/* Bottom: Tech Stack Pills */}
                {techs.length > 0 && (
                  <div className="pt-4 border-t border-inherit/40 flex flex-wrap items-center gap-1.5">
                    {techs.map((tech, tIdx) => (
                      <span
                        key={tIdx}
                        className={`text-xs font-mono font-medium px-2.5 py-1 rounded-md transition-colors ${
                          isTerminal
                            ? 'bg-slate-900 text-sky-300 border border-slate-800'
                            : isDarkMode
                            ? 'bg-slate-800/80 text-slate-200 border border-slate-700/60'
                            : 'bg-slate-100 text-slate-700 border border-slate-200/80'
                        }`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
