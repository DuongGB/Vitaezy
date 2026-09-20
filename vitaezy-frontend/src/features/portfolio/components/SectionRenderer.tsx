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
                <h4 className="font-heading font-semibold text-lg text-primary">{item.position}</h4>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span className="font-medium">{item.company}</span>
                  <span>{item.startDate} - {item.endDate || t('common.present', 'Hiện tại')}</span>
                </div>
                <p className="text-gray-700 whitespace-pre-wrap">{item.description}</p>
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
              <div key={idx} className="bg-white p-4 rounded shadow-sm border border-gray-100">
                <h4 className="font-heading font-semibold text-primary">{item.degree}</h4>
                <div className="text-gray-800 font-medium">{item.institution}</div>
                <div className="text-sm text-gray-500">{item.startDate} - {item.endDate}</div>
              </div>
            ))}
          </div>
        );
      }

      case 'SKILL': {
        const items = (section.content.items as any[]) || [];
        return (
          <div className="flex flex-wrap gap-2">
            {items.map((item, idx) => (
              <span key={idx} className="bg-secondary bg-opacity-10 text-secondary px-3 py-1 rounded-full text-sm font-medium">
                {item.name}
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
              <div key={idx} className="border border-gray-200 rounded p-4 hover:shadow-md transition-shadow">
                <h4 className="font-heading font-semibold text-lg mb-2">{item.name}</h4>
                <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                {item.technologies && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {item.technologies.map((tech: string, i: number) => (
                      <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded">{tech}</span>
                    ))}
                  </div>
                )}
                {item.link && (
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                    {t('common.viewProject', 'Xem dự án')}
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
          <ul className="list-disc pl-5 space-y-2">
            {items.map((item, idx) => (
              <li key={idx}>
                <span className="font-medium">{item.name}</span>
                <span className="text-gray-500 ml-2">— {item.issuer} ({item.date})</span>
              </li>
            ))}
          </ul>
        );
      }

      case 'CUSTOM':
      default: {
        return (
          <div className="prose max-w-none text-gray-800">
            {section.content.text as string}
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
