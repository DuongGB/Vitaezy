import React from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';

interface SectionRendererProps {
  section: Section;
}

export const SectionRenderer: React.FC<SectionRendererProps> = ({ section }) => {
  const { t } = useTranslation();
  if (!section.visible) return null;

  const renderContent = () => {
    switch (section.type) {
      case 'EXPERIENCE': {
        const items = (section.content.items as any[]) || [];
        return (
          <div className="space-y-4">
            {items.map((item, idx) => (
              <div key={idx} className="border-l-2 border-primary pl-4 pb-4">
                <h4 className="font-heading font-semibold text-lg text-primary">{item.position || item.role || item.title}</h4>
                <div className="flex flex-wrap justify-between items-center text-sm text-gray-600 mb-2 gap-2">
                  <span className="font-medium">{item.company || item.organization}</span>
                  <span className="text-xs font-mono text-gray-500 bg-gray-100/80 px-2 py-0.5 rounded">
                    {item.duration || (item.startDate ? `${item.startDate} - ${item.endDate || t('common.present', 'Hiện tại')}` : '')}
                  </span>
                </div>
                <p className="text-gray-700 text-sm whitespace-pre-line leading-relaxed">{item.description || item.summary}</p>
              </div>
            ))}
          </div>
        );
      }
      
      case 'EDUCATION': {
        const items = (section.content.items as any[]) || [];
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item, idx) => (
              <div key={idx} className="bg-white p-4 rounded-xl shadow-xs border border-gray-100">
                <h4 className="font-heading font-semibold text-primary">{item.degree || item.major || item.title}</h4>
                <div className="text-gray-800 font-medium text-sm mt-0.5">{item.institution || item.school || item.university}</div>
                <div className="text-xs text-gray-500 font-mono mt-1">
                  {item.duration || (item.startDate ? `${item.startDate} - ${item.endDate || ''}` : item.year || '')}
                </div>
                {item.description && <p className="text-xs text-gray-600 mt-2 leading-relaxed">{item.description}</p>}
              </div>
            ))}
          </div>
        );
      }

      case 'SKILL': {
        const items = (section.content.items as any[]) || [];
        const hasStructuredItems = items.some(item => item.category || item.description);

        if (hasStructuredItems) {
          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {items.map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-xs text-primary font-mono">{item.category || item.name}</span>
                    {item.level && (
                      <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-white text-gray-600 border border-gray-200">
                        {item.level}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">{item.description || item.name}</p>
                </div>
              ))}
            </div>
          );
        }

        return (
          <div className="flex flex-wrap gap-2">
            {items.map((item, idx) => (
              <span key={idx} className="bg-secondary bg-opacity-10 text-secondary px-3 py-1 rounded-full text-xs font-medium border border-secondary/20">
                {item.name || item.skill || item.title || (typeof item === 'string' ? item : '')}
              </span>
            ))}
          </div>
        );
      }

      case 'PROJECT': {
        const items = (section.content.items as any[]) || [];
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item, idx) => (
              <div key={idx} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow bg-white flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className="font-heading font-semibold text-base text-gray-900">{item.name || item.title}</h4>
                    {item.role && <span className="text-[10px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded shrink-0">{item.role}</span>}
                  </div>
                  <p className="text-gray-600 text-xs mb-3 leading-relaxed">{item.description}</p>
                  {item.technologies && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {item.technologies.map((tech: string, i: number) => (
                        <span key={i} className="text-[11px] bg-gray-100 px-2 py-0.5 rounded text-gray-700 font-mono">{tech}</span>
                      ))}
                    </div>
                  )}
                </div>
                {item.link && (
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline font-medium inline-flex items-center gap-1 mt-2">
                    <span>{t('common.viewProject', 'Xem dự án')}</span>
                    <span className="text-[10px]">↗</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        );
      }

      case 'CERTIFICATION': {
        const items = (section.content.items as any[]) || [];
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {items.map((item, idx) => (
              <div key={idx} className="p-3 rounded-xl border border-gray-100 bg-white flex items-start gap-2.5 shadow-2xs">
                <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                <div>
                  <div className="font-medium text-xs text-gray-900">{item.name || item.title}</div>
                  <div className="text-[11px] text-gray-500 mt-0.5">
                    {item.issuer || item.organization} {item.date || item.year ? `• ${item.date || item.year}` : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      }

      case 'CUSTOM':
      default: {
        if (Array.isArray(section.content.items)) {
          return (
            <div className="space-y-3">
              {(section.content.items as any[]).map((item, idx) => (
                <div key={idx} className="border-b border-gray-100 pb-2.5 last:border-b-0">
                  <div className="font-semibold text-sm text-gray-900">{item.title || item.name}</div>
                  {item.subtitle && <div className="text-xs text-gray-500">{item.subtitle}</div>}
                  {item.description && <p className="text-xs text-gray-600 mt-1 leading-relaxed">{item.description}</p>}
                </div>
              ))}
            </div>
          );
        }
        return (
          <div className="prose max-w-none text-xs text-gray-800 leading-relaxed whitespace-pre-wrap">
            {typeof section.content.text === 'string' ? section.content.text : JSON.stringify(section.content)}
          </div>
        );
      }
    }
  };

  return (
    <section className="mb-8">
      <h3 className="font-heading text-2xl font-bold mb-4 pb-2 border-b-2 border-gray-100 text-primary uppercase tracking-wider">
        {section.title}
      </h3>
      {renderContent()}
    </section>
  );
};
