import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useGuestCvStore } from '../hooks/useGuestCvStore';
import { PROFESSIONS } from '../utils/industryPresets';
import { printCvDocument } from '../utils/printCv';
import { 
  Printer, 
  FileJson, 
  ExternalLink, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  Award,
  BookOpen,
  FileText
} from 'lucide-react';
import { usePaginationTracker, A4_PAGE_HEIGHT_PX } from '../hooks/usePaginationTracker';

export const CvPreviewRenderer: React.FC = () => {
  const { t } = useTranslation();
  const { profession, targetPosition, personalInfo, sections } = useGuestCvStore();
  const cvPrintRef = useRef<HTMLDivElement>(null);
  const { totalPages, isSinglePage } = usePaginationTracker(cvPrintRef);

  const currentProfMeta = PROFESSIONS[profession];

  const handlePrint = () => {
    printCvDocument();
  };

  const handleExportJsonResume = () => {
    const jsonResume = {
      $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
      basics: {
        name: personalInfo.fullName,
        label: targetPosition,
        email: personalInfo.email,
        phone: personalInfo.phone,
        summary: personalInfo.summary,
        location: { address: personalInfo.location },
        profiles: [
          ...(personalInfo.github ? [{ network: 'GitHub', url: personalInfo.github }] : []),
          ...(personalInfo.linkedin ? [{ network: 'LinkedIn', url: personalInfo.linkedin }] : []),
        ],
      },
      work: sections
        .filter((s) => s.type === 'EXPERIENCE')
        .flatMap((s) => (s.content as any).items || [])
        .map((item: any) => ({
          name: item.company,
          position: item.role,
          startDate: item.duration,
          summary: item.description,
        })),
      education: sections
        .filter((s) => s.type === 'EDUCATION')
        .flatMap((s) => (s.content as any).items || [])
        .map((item: any) => ({
          institution: item.institution,
          area: item.degree,
          studyType: item.score,
          startDate: item.year,
        })),
      skills: sections
        .filter((s) => s.type === 'SKILL')
        .flatMap((s) => (s.content as any).items || [])
        .map((item: any) => ({
          name: item.name,
          level: item.level,
        })),
      projects: sections
        .filter((s) => s.type === 'PROJECT')
        .flatMap((s) => (s.content as any).items || [])
        .map((item: any) => ({
          name: item.title,
          description: item.description,
          url: item.link,
        })),
    };

    const blob = new Blob([JSON.stringify(jsonResume, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${personalInfo.fullName.replace(/\s+/g, '_')}_Resume.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Top Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${currentProfMeta.colorScheme.bgBadge}`}>
            {currentProfMeta.title} Style
          </span>
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all ${
            isSinglePage 
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
              : 'bg-amber-50 text-amber-800 border-amber-300'
          }`}>
            <FileText className="w-3.5 h-3.5" />
            <span>
              {isSinglePage 
                ? t('canvas.singlePageAts', '1 Trang A4 (ATS)') 
                : t('canvas.multiPageA4', { count: totalPages, defaultValue: `${totalPages} Trang A4` })}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
            title={t('canvas.exportPdfTooltip', 'In hoặc Lưu dạng PDF (A4)')}
          >
            <Printer className="w-3.5 h-3.5 text-blue-600" />
            <span>{t('canvas.exportPdf', 'Xuất PDF (A4)')}</span>
          </button>

          <button
            onClick={handleExportJsonResume}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
            title={t('canvas.exportJsonTooltip', 'Tải tệp JSON Resume chuẩn quốc tế')}
          >
            <FileJson className="w-3.5 h-3.5 text-emerald-600" />
            <span>JSON Resume</span>
          </button>
        </div>
      </div>

      {/* CV Sheet Container with subtle shadow & A4 aspect ratio */}
      <div className="overflow-y-auto flex-1 flex justify-center p-2 sm:p-4 bg-slate-100/70 rounded-xl border border-gray-200">
        <div 
          ref={cvPrintRef}
          id="cv-printable-area"
          className={`w-full max-w-[800px] bg-white text-gray-800 shadow-md rounded-lg p-8 sm:p-12 transition-all relative print:shadow-none print:m-0 print:p-8 print:w-full ${
            profession === 'ACADEMIC' ? 'font-serif' : 'font-sans'
          }`}
          style={{ minHeight: `${A4_PAGE_HEIGHT_PX}px` }}
        >


          {/* HEADER SECTION */}
          <header className={`cv-auto-page-break pb-6 mb-6 border-b-2 ${
            profession === 'TECH' ? 'border-blue-600' :
            profession === 'CREATIVE' ? 'border-pink-500' :
            profession === 'BUSINESS' ? 'border-teal-600' : 'border-indigo-900'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                  {personalInfo.fullName || t('cvHeader.placeholderFullName', 'Họ và Tên của bạn')}
                </h1>
                <p className={`text-lg font-semibold mt-1 ${
                  profession === 'TECH' ? 'text-blue-600' :
                  profession === 'CREATIVE' ? 'text-pink-600' :
                  profession === 'BUSINESS' ? 'text-teal-700' : 'text-indigo-800'
                }`}>
                  {targetPosition || t('cvHeader.placeholderTarget', 'Vị trí công việc mục tiêu')}
                </p>
              </div>
            </div>

            {/* Contact details */}
            <div className="flex flex-wrap gap-y-1.5 gap-x-4 text-xs text-gray-600 mt-4">
              {personalInfo.email && (
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-gray-400" /> {personalInfo.email}
                </span>
              )}
              {personalInfo.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-gray-400" /> {personalInfo.phone}
                </span>
              )}
              {personalInfo.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" /> {personalInfo.location}
                </span>
              )}
              {personalInfo.website && (
                <span className="flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-gray-400" /> {personalInfo.website.replace('https://', '')}
                </span>
              )}
              {personalInfo.github && (
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5 text-gray-400 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
                  {personalInfo.github.replace('https://github.com/', '')}
                </span>
              )}
              {personalInfo.linkedin && (
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5 text-gray-400 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                  {personalInfo.linkedin.replace('https://linkedin.com/in/', '')}
                </span>
              )}
            </div>

            {/* Summary statement */}
            {personalInfo.summary && (
              <div className="mt-4 text-xs text-gray-700 leading-relaxed bg-gray-50/70 p-3 rounded-lg border border-gray-100">
                {personalInfo.summary}
              </div>
            )}
          </header>

          {/* DYNAMIC SECTIONS */}
          <div className="space-y-6">
            {sections
              .sort((a, b) => a.orderIndex - b.orderIndex)
              .map((section, idx) => {
                const items = (section.content as any)?.items || [];

                return (
                  <section key={idx} className="cv-auto-page-break space-y-3">
                    {/* Section Title */}
                    <div className="flex items-center gap-2 border-b border-gray-200 pb-1">
                      {section.type === 'EXPERIENCE' && <Briefcase className="w-4 h-4 text-blue-600" />}
                      {section.type === 'EDUCATION' && <GraduationCap className="w-4 h-4 text-indigo-600" />}
                      {section.type === 'SKILL' && <Wrench className="w-4 h-4 text-teal-600" />}
                      {section.type === 'PROJECT' && <FolderGit2 className="w-4 h-4 text-purple-600" />}
                      {section.type === 'CERTIFICATION' && <Award className="w-4 h-4 text-amber-600" />}
                      {section.type === 'CUSTOM' && <BookOpen className="w-4 h-4 text-rose-600" />}

                      <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                        {section.title}
                      </h2>
                    </div>

                    {/* Section Content */}
                    {/* 1. EXPERIENCE */}
                    {section.type === 'EXPERIENCE' && (
                      <div className="space-y-4">
                        {items.map((item: any, i: number) => (
                          <div key={i} className="cv-auto-page-break text-xs space-y-1">
                            <div className="flex justify-between items-baseline font-bold text-gray-900 text-sm">
                              <span>{item.role}</span>
                              <span className="text-xs font-normal text-gray-500">{item.duration}</span>
                            </div>
                            <div className="text-xs font-semibold text-gray-700">
                              {item.company}
                            </div>
                            {item.description && (
                              <p className="text-gray-600 text-xs leading-relaxed whitespace-pre-line mt-1">
                                {item.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 2. EDUCATION */}
                    {section.type === 'EDUCATION' && (
                      <div className="space-y-3">
                        {items.map((item: any, i: number) => (
                          <div key={i} className="cv-auto-page-break text-xs space-y-0.5">
                            <div className="flex justify-between items-baseline font-bold text-gray-900">
                              <span>{item.degree}</span>
                              <span className="text-xs font-normal text-gray-500">{item.year}</span>
                            </div>
                            <div className="text-gray-700 font-medium">{item.institution}</div>
                            {item.score && <div className="text-gray-500 italic mt-0.5">{item.score}</div>}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 3. SKILLS */}
                    {section.type === 'SKILL' && (
                      <div className="cv-auto-page-break flex flex-wrap gap-1.5">
                        {items.map((item: any, i: number) => (
                          <span
                            key={i}
                            className={`text-xs px-2.5 py-1 rounded-md font-medium border ${
                              profession === 'TECH'
                                ? 'bg-blue-50 text-blue-800 border-blue-200'
                                : profession === 'CREATIVE'
                                ? 'bg-pink-50 text-pink-800 border-pink-200'
                                : profession === 'BUSINESS'
                                ? 'bg-teal-50 text-teal-800 border-teal-200'
                                : 'bg-slate-100 text-slate-800 border-slate-300'
                            }`}
                          >
                            {item.name} {item.level && <span className="text-[10px] text-gray-500">({item.level})</span>}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* 4. PROJECTS */}
                    {section.type === 'PROJECT' && (
                      <div className="space-y-3">
                        {items.map((item: any, i: number) => (
                          <div key={i} className="cv-auto-page-break text-xs space-y-1">
                            <div className="flex justify-between items-baseline font-bold text-gray-900">
                              <span className="flex items-center gap-1.5">
                                {item.title}
                                {item.link && (
                                  <a href={item.link} target="_blank" rel="noreferrer" className="text-blue-500 hover:text-blue-700 inline-flex items-center">
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </span>
                              {item.role && <span className="text-gray-500 font-normal">{item.role}</span>}
                            </div>
                            {item.description && (
                              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                                {item.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 5. CERTIFICATION & CUSTOM / PUBLICATIONS */}
                    {(section.type === 'CERTIFICATION' || section.type === 'CUSTOM') && (
                      <div className="space-y-2">
                        {items.map((item: any, i: number) => (
                          <div key={i} className="cv-auto-page-break text-xs flex justify-between gap-4">
                            <span className="text-gray-800 font-medium">
                              • {item.name || item.title}
                            </span>
                            {item.year && <span className="text-gray-500 shrink-0">{item.year}</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
          </div>

          {/* Footer note for public sharing */}
          <footer className="mt-12 pt-6 border-t border-gray-100 flex justify-between items-center text-[10px] text-gray-400">
            <span>{t('editor.footerAttribution', 'Được tạo và tối ưu hóa bằng Vitaezy AI CV Builder')}</span>
            <span className="flex items-center gap-1">
              Public Portfolio Link: <span className="font-mono text-blue-600">vitaezy.io/p/profile</span>
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
};
