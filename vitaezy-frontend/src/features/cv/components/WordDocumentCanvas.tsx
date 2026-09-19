import React from 'react';
import { useTranslation } from 'react-i18next';
import { useGuestCvStore } from '../hooks/useGuestCvStore';
import { 
  ArrowUp, 
  ArrowDown, 
  Trash2, 
  Plus, 
  ExternalLink,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  Award,
  BookOpen
} from 'lucide-react';

export const WordDocumentCanvas: React.FC = () => {
  const { t } = useTranslation();
  const {
    targetPosition,
    personalInfo,
    sections,
    docFont,
    docFontSize,
    docMargins,
    docLayout,
    docAlign,
    zoomLevel,
    updateTargetPosition,
    updatePersonalInfo,
    updateSection,
    deleteSection,
    moveSection,
  } = useGuestCvStore();

  // Font mapping
  const fontClass = 
    docFont === 'serif' ? 'font-serif' :
    docFont === 'mono' ? 'font-mono' : 'font-sans';

  // Font size mapping
  const sizeStyle = {
    fontSize: docFontSize === '10pt' ? '13px' : docFontSize === '12pt' ? '16px' : '14px',
    lineHeight: '1.6',
  };

  // Margins mapping
  const paddingClass = 
    docMargins === 'narrow' ? 'p-8 sm:p-10' :
    docMargins === 'wide' ? 'p-12 sm:p-16' : 'p-10 sm:p-14';

  // Alignment mapping
  const alignClass = 
    docAlign === 'center' ? 'text-center' :
    docAlign === 'justify' ? 'text-justify' : 'text-left';

  // Inline Handlers for Section Items
  const handleItemChange = (sectionIdx: number, itemIdx: number, field: string, val: string) => {
    const sec = sections[sectionIdx];
    if (!sec) return;
    const items = [...((sec.content as any)?.items || [])];
    if (items[itemIdx]) {
      items[itemIdx] = { ...items[itemIdx], [field]: val };
      updateSection(sectionIdx, { content: { items } });
    }
  };

  const handleAddItem = (sectionIdx: number) => {
    const sec = sections[sectionIdx];
    if (!sec) return;
    const items = [...((sec.content as any)?.items || [])];

    if (sec.type === 'EXPERIENCE') {
      items.push({
        id: `exp-${Date.now()}`,
        role: t('canvas.rolePlaceholder', 'Chức danh...'),
        company: t('canvas.companyPlaceholder', 'Tên công ty / Tổ chức...'),
        duration: '2023 - Present',
        description: '• ' + t('canvas.descPlaceholder', 'Mô tả trách nhiệm và kết quả...'),
      });
    } else if (sec.type === 'SKILL') {
      items.push({ id: `sk-${Date.now()}`, name: t('canvas.skillNamePlaceholder', 'Kỹ năng mới'), level: 'Advanced' });
    } else if (sec.type === 'EDUCATION') {
      items.push({
        id: `edu-${Date.now()}`,
        degree: t('canvas.degreePlaceholder', 'Bằng cấp / Ngành học...'),
        institution: t('canvas.institutionPlaceholder', 'Tên trường / Học viện...'),
        year: '2023',
        score: t('canvas.scorePlaceholder', 'Xếp loại / GPA...'),
      });
    } else if (sec.type === 'PROJECT') {
      items.push({
        id: `proj-${Date.now()}`,
        title: t('canvas.projectTitlePlaceholder', 'Tên dự án...'),
        role: t('canvas.projectRolePlaceholder', 'Vai trò...'),
        link: '',
        description: t('canvas.projectDescPlaceholder', 'Mô tả ngắn gọn kết quả đạt được.'),
      });
    } else {
      items.push({ id: `item-${Date.now()}`, name: t('canvas.certNamePlaceholder', 'Mục mới thêm'), year: '' });
    }

    updateSection(sectionIdx, { content: { items } });
  };

  const handleRemoveItem = (sectionIdx: number, itemIdx: number) => {
    const sec = sections[sectionIdx];
    if (!sec) return;
    const items = [...((sec.content as any)?.items || [])];
    items.splice(itemIdx, 1);
    updateSection(sectionIdx, { content: { items } });
  };

  // Render an individual section component
  const renderSectionBlock = (section: any, idx: number) => {
    const items = (section.content as any)?.items || [];

    return (
      <div 
        key={idx} 
        className="group/section relative transition-all rounded-lg p-2.5 -mx-2.5 hover:bg-slate-50/60 border border-transparent hover:border-slate-200/80"
      >
        {/* Floating Word Action Toolbar on Hover */}
        <div className="absolute top-1 right-1 opacity-0 group-hover/section:opacity-100 transition-opacity bg-white border border-[#EAEAEA] rounded-md shadow-sm flex items-center gap-0.5 p-0.5 z-20 no-print">
          <button
            onClick={() => moveSection(idx, idx - 1)}
            disabled={idx === 0}
            className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded hover:bg-slate-100"
            title={t('canvas.moveUpTitle', 'Di chuyển lên')}
          >
            <ArrowUp className="w-3 h-3" />
          </button>
          <button
            onClick={() => moveSection(idx, idx + 1)}
            disabled={idx === sections.length - 1}
            className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded hover:bg-slate-100"
            title={t('canvas.moveDownTitle', 'Di chuyển xuống')}
          >
            <ArrowDown className="w-3 h-3" />
          </button>
          <button
            onClick={() => handleAddItem(idx)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title={t('common.edit', 'Thêm mục vào khối này')}
          >
            <Plus className="w-3 h-3" />
          </button>
          <button
            onClick={() => deleteSection(idx)}
            className="p-1 text-red-500 hover:bg-red-50 rounded"
            title={t('canvas.deleteSectionTitle', 'Xóa khối')}
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* Section Heading (Editable) */}
        <div className="flex items-center gap-2 border-b border-[#111111] pb-1 mb-3">
          {section.type === 'EXPERIENCE' && <Briefcase className="w-3.5 h-3.5 text-[#111111]" />}
          {section.type === 'EDUCATION' && <GraduationCap className="w-3.5 h-3.5 text-[#111111]" />}
          {section.type === 'SKILL' && <Wrench className="w-3.5 h-3.5 text-[#111111]" />}
          {section.type === 'PROJECT' && <FolderGit2 className="w-3.5 h-3.5 text-[#111111]" />}
          {section.type === 'CERTIFICATION' && <Award className="w-3.5 h-3.5 text-[#111111]" />}
          {section.type === 'CUSTOM' && <BookOpen className="w-3.5 h-3.5 text-[#111111]" />}

          <input
            type="text"
            value={section.title}
            onChange={(e) => updateSection(idx, { title: e.target.value })}
            className="font-bold text-xs sm:text-sm tracking-wider uppercase text-[#111111] bg-transparent border-none p-0 focus:outline-none focus:ring-1 focus:ring-blue-400 rounded w-full"
          />
        </div>

        {/* 1. EXPERIENCE BLOCK */}
        {section.type === 'EXPERIENCE' && (
          <div className="space-y-4">
            {items.map((item: any, itemIdx: number) => (
              <div key={item.id || itemIdx} className="group/item relative space-y-1">
                <button
                  onClick={() => handleRemoveItem(idx, itemIdx)}
                  className="absolute -right-2 top-0 opacity-0 group-hover/item:opacity-100 text-red-400 hover:text-red-600 p-0.5 rounded no-print text-[10px]"
                  title={t('canvas.removeItemTitle', 'Xóa mục')}
                >
                  ×
                </button>

                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline font-semibold text-[#111111] gap-1">
                  <input
                    type="text"
                    value={item.role}
                    onChange={(e) => handleItemChange(idx, itemIdx, 'role', e.target.value)}
                    placeholder={t('canvas.rolePlaceholder', 'Chức danh đảm nhiệm...')}
                    className="font-bold text-[#111111] bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded w-full sm:w-2/3"
                  />
                  <input
                    type="text"
                    value={item.duration}
                    onChange={(e) => handleItemChange(idx, itemIdx, 'duration', e.target.value)}
                    placeholder={t('canvas.durationPlaceholder', 'Thời gian làm việc...')}
                    className="text-xs text-[#787774] font-normal sm:text-right bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded w-full sm:w-1/3"
                  />
                </div>

                <div>
                  <input
                    type="text"
                    value={item.company}
                    onChange={(e) => handleItemChange(idx, itemIdx, 'company', e.target.value)}
                    placeholder={t('canvas.companyPlaceholder', 'Tên công ty...')}
                    className="text-xs font-medium text-slate-700 bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded w-full"
                  />
                </div>

                <textarea
                  rows={item.description ? item.description.split('\n').length + 1 : 2}
                  value={item.description}
                  onChange={(e) => handleItemChange(idx, itemIdx, 'description', e.target.value)}
                  placeholder={t('canvas.descPlaceholder', 'Mô tả thành tựu định lượng...')}
                  className="w-full text-xs leading-relaxed text-[#333333] bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded resize-none"
                />
              </div>
            ))}
            <button
              onClick={() => handleAddItem(idx)}
              className="text-xs font-medium text-blue-600 hover:text-blue-800 no-print"
            >
              {t('canvas.addExperienceItem', '+ Thêm kinh nghiệm làm việc')}
            </button>
          </div>
        )}

        {/* 2. SKILLS BLOCK */}
        {section.type === 'SKILL' && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {items.map((item: any, itemIdx: number) => (
              <span
                key={item.id || itemIdx}
                className="group/tag inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#F7F6F3] border border-[#EAEAEA] text-[#111111]"
              >
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => handleItemChange(idx, itemIdx, 'name', e.target.value)}
                  placeholder={t('canvas.skillNamePlaceholder', 'Kỹ năng...')}
                  className="bg-transparent border-none p-0 text-xs text-[#111111] focus:outline-none w-auto max-w-[150px]"
                />
                <button
                  onClick={() => handleRemoveItem(idx, itemIdx)}
                  className="opacity-0 group-hover/tag:opacity-100 text-slate-400 hover:text-red-500 no-print text-[11px]"
                  title={t('canvas.removeItemTitle', 'Xóa mục')}
                >
                  ×
                </button>
              </span>
            ))}
            <button
              onClick={() => handleAddItem(idx)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-blue-600 bg-blue-50/60 border border-blue-200/60 hover:bg-blue-100/60 transition-colors no-print"
            >
              {t('canvas.addSkillItem', '+ Thêm kỹ năng')}
            </button>
          </div>
        )}

        {/* 3. EDUCATION BLOCK */}
        {section.type === 'EDUCATION' && (
          <div className="space-y-3">
            {items.map((item: any, itemIdx: number) => (
              <div key={item.id || itemIdx} className="group/item relative space-y-0.5">
                <button
                  onClick={() => handleRemoveItem(idx, itemIdx)}
                  className="absolute -right-2 top-0 opacity-0 group-hover/item:opacity-100 text-red-400 hover:text-red-600 p-0.5 rounded no-print text-[10px]"
                  title={t('canvas.removeItemTitle', 'Xóa mục')}
                >
                  ×
                </button>
                <div className="flex justify-between items-baseline font-semibold text-[#111111]">
                  <input
                    type="text"
                    value={item.degree}
                    onChange={(e) => handleItemChange(idx, itemIdx, 'degree', e.target.value)}
                    placeholder={t('canvas.degreePlaceholder', 'Bằng cấp / Ngành học...')}
                    className="font-bold text-xs sm:text-sm bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded w-2/3"
                  />
                  <input
                    type="text"
                    value={item.year}
                    onChange={(e) => handleItemChange(idx, itemIdx, 'year', e.target.value)}
                    placeholder={t('canvas.yearPlaceholder', 'Niên khóa...')}
                    className="text-xs text-[#787774] text-right bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded w-1/3"
                  />
                </div>
                <div className="flex justify-between items-baseline text-xs text-slate-600">
                  <input
                    type="text"
                    value={item.institution}
                    onChange={(e) => handleItemChange(idx, itemIdx, 'institution', e.target.value)}
                    placeholder={t('canvas.institutionPlaceholder', 'Tên trường...')}
                    className="bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded w-2/3"
                  />
                  <input
                    type="text"
                    value={item.score || ''}
                    onChange={(e) => handleItemChange(idx, itemIdx, 'score', e.target.value)}
                    placeholder={t('canvas.scorePlaceholder', 'Xếp loại / GPA...')}
                    className="text-right italic bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded w-1/3"
                  />
                </div>
              </div>
            ))}
            <button
              onClick={() => handleAddItem(idx)}
              className="text-xs font-medium text-blue-600 hover:text-blue-800 no-print"
            >
              {t('canvas.addEducationItem', '+ Thêm học vấn')}
            </button>
          </div>
        )}

        {/* 4. PROJECTS BLOCK */}
        {section.type === 'PROJECT' && (
          <div className="space-y-3">
            {items.map((item: any, itemIdx: number) => (
              <div key={item.id || itemIdx} className="group/item relative space-y-1">
                <button
                  onClick={() => handleRemoveItem(idx, itemIdx)}
                  className="absolute -right-2 top-0 opacity-0 group-hover/item:opacity-100 text-red-400 hover:text-red-600 p-0.5 rounded no-print text-[10px]"
                  title={t('canvas.removeItemTitle', 'Xóa mục')}
                >
                  ×
                </button>
                <div className="flex justify-between items-baseline font-semibold text-[#111111]">
                  <div className="flex items-center gap-1.5 w-2/3">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => handleItemChange(idx, itemIdx, 'title', e.target.value)}
                      placeholder={t('canvas.projectTitlePlaceholder', 'Tên dự án...')}
                      className="font-bold text-xs sm:text-sm bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded w-full"
                    />
                    {item.link && (
                      <a href={item.link} target="_blank" rel="noreferrer" className="text-blue-500 hover:text-blue-700 shrink-0">
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <input
                    type="text"
                    value={item.role}
                    onChange={(e) => handleItemChange(idx, itemIdx, 'role', e.target.value)}
                    placeholder={t('canvas.projectRolePlaceholder', 'Vai trò...')}
                    className="text-xs text-[#787774] text-right bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded w-1/3"
                  />
                </div>
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => handleItemChange(idx, itemIdx, 'description', e.target.value)}
                  placeholder={t('canvas.projectDescPlaceholder', 'Mô tả dự án, công nghệ sử dụng và kết quả...')}
                  className="w-full text-xs text-slate-600 bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded resize-none"
                />
              </div>
            ))}
            <button
              onClick={() => handleAddItem(idx)}
              className="text-xs font-medium text-blue-600 hover:text-blue-800 no-print"
            >
              {t('canvas.addProjectItem', '+ Thêm dự án')}
            </button>
          </div>
        )}

        {/* 5. CERTIFICATION & CUSTOM */}
        {(section.type === 'CERTIFICATION' || section.type === 'CUSTOM') && (
          <div className="space-y-2">
            {items.map((item: any, itemIdx: number) => (
              <div key={item.id || itemIdx} className="group/item relative flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-400">•</span>
                <input
                  type="text"
                  value={item.name || item.title}
                  onChange={(e) => handleItemChange(idx, itemIdx, item.name !== undefined ? 'name' : 'title', e.target.value)}
                  placeholder={t('canvas.certNamePlaceholder', 'Nội dung chứng chỉ / bài báo...')}
                  className="flex-1 bg-transparent border-none p-0 font-medium text-slate-800 focus:bg-blue-50/50 focus:outline-none rounded"
                />
                {item.year !== undefined && (
                  <input
                    type="text"
                    value={item.year}
                    onChange={(e) => handleItemChange(idx, itemIdx, 'year', e.target.value)}
                    placeholder={t('canvas.yearPlaceholder', 'Năm...')}
                    className="w-16 text-right text-slate-500 bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded"
                  />
                )}
                <button
                  onClick={() => handleRemoveItem(idx, itemIdx)}
                  className="opacity-0 group-hover/item:opacity-100 text-red-400 hover:text-red-600 no-print"
                  title={t('canvas.removeItemTitle', 'Xóa mục')}
                >
                  ×
                </button>
              </div>
            ))}
            <button
              onClick={() => handleAddItem(idx)}
              className="text-xs font-medium text-blue-600 hover:text-blue-800 no-print"
            >
              {t('canvas.addCustomItem', '+ Thêm mục mới')}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="word-canvas-wrapper w-full overflow-x-auto py-6 px-2 sm:px-4 bg-[#EDECE8] border border-[#CBD5E1] rounded-b-xl flex justify-center min-h-[1150px] print:p-0 print:m-0 print:bg-white print:border-none print:min-h-0 print:overflow-visible">
      {/* A4 Sheet Container */}
      <div 
        id="word-a4-sheet"
        className={`word-page-sheet bg-white text-[#111111] shadow-word-page rounded-sm transition-all relative ${paddingClass} ${fontClass} ${alignClass} print:shadow-none print:border-none print:m-0 print:w-full print:max-w-full`}
        style={{
          width: '794px', // Standard 210mm at 96 DPI
          minHeight: '1123px', // Standard 297mm at 96 DPI
          transform: `scale(${zoomLevel / 100})`,
          transformOrigin: 'top center',
          ...sizeStyle,
        }}
      >
        {/* HEADER: PERSONAL INFO (INLINE EDITABLE) */}
        <header className="pb-6 mb-6 border-b-2 border-[#111111] space-y-2">
          {/* Full Name */}
          <div>
            <input
              type="text"
              value={personalInfo.fullName}
              onChange={(e) => updatePersonalInfo({ fullName: e.target.value })}
              placeholder={t('canvas.fullNamePlaceholder', 'HỌ VÀ TÊN CỦA BẠN')}
              className="w-full text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111] bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded"
            />
          </div>

          {/* Target Position */}
          <div>
            <input
              type="text"
              value={targetPosition}
              onChange={(e) => updateTargetPosition(e.target.value)}
              placeholder={t('canvas.targetPositionPlaceholder', 'Chức danh / Vị trí mục tiêu...')}
              className="w-full text-sm sm:text-base font-semibold text-[#444444] bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded"
            />
          </div>

          {/* Contact Details Grid */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#555555] pt-1">
            <input
              type="email"
              value={personalInfo.email}
              onChange={(e) => updatePersonalInfo({ email: e.target.value })}
              placeholder={t('canvas.emailPlaceholder', 'Email liên hệ')}
              className="bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded min-w-[150px]"
            />
            <span className="text-slate-300">•</span>
            <input
              type="text"
              value={personalInfo.phone}
              onChange={(e) => updatePersonalInfo({ phone: e.target.value })}
              placeholder={t('canvas.phonePlaceholder', 'Số điện thoại')}
              className="bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded min-w-[120px]"
            />
            <span className="text-slate-300">•</span>
            <input
              type="text"
              value={personalInfo.location}
              onChange={(e) => updatePersonalInfo({ location: e.target.value })}
              placeholder={t('canvas.locationPlaceholder', 'Địa điểm')}
              className="bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded min-w-[120px]"
            />
            {personalInfo.website && (
              <>
                <span className="text-slate-300">•</span>
                <input
                  type="text"
                  value={personalInfo.website}
                  onChange={(e) => updatePersonalInfo({ website: e.target.value })}
                  placeholder={t('canvas.websitePlaceholder', 'Website')}
                  className="bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded min-w-[120px]"
                />
              </>
            )}
            {personalInfo.github && (
              <>
                <span className="text-slate-300">•</span>
                <input
                  type="text"
                  value={personalInfo.github}
                  onChange={(e) => updatePersonalInfo({ github: e.target.value })}
                  placeholder={t('canvas.githubPlaceholder', 'GitHub URL')}
                  className="bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded min-w-[120px]"
                />
              </>
            )}
          </div>

          {/* Professional Summary */}
          <div className="pt-2">
            <textarea
              rows={3}
              value={personalInfo.summary}
              onChange={(e) => updatePersonalInfo({ summary: e.target.value })}
              placeholder={t('canvas.summaryPlaceholder', 'Đoạn tóm tắt chuyên môn...')}
              className="w-full text-xs leading-relaxed text-[#444444] bg-transparent border-none p-0 focus:bg-blue-50/50 focus:outline-none rounded resize-none"
            />
          </div>
        </header>

        {/* BODY LAYOUT: 1-COLUMN OR 2-COLUMNS */}
        {docLayout === 'two-column' ? (
          <div className="grid grid-cols-12 gap-6">
            {/* Left Sidebar (4 Cols) */}
            <div className="col-span-4 space-y-4 border-r border-[#EAEAEA] pr-4">
              {sections
                .filter((s) => s.type === 'SKILL' || s.type === 'EDUCATION' || s.type === 'CERTIFICATION')
                .map((section, idx) => renderSectionBlock(section, idx))}
            </div>

            {/* Main Column (8 Cols) */}
            <div className="col-span-8 space-y-5">
              {sections
                .filter((s) => s.type !== 'SKILL' && s.type !== 'EDUCATION' && s.type !== 'CERTIFICATION')
                .map((section, idx) => renderSectionBlock(section, idx))}
            </div>
          </div>
        ) : (
          /* Single Column (Classic ATS Standard) */
          <div className="space-y-5">
            {sections.map((section, idx) => renderSectionBlock(section, idx))}
          </div>
        )}

        {/* Footer info note */}
        <div className="mt-14 pt-4 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 no-print select-none">
          <span>Khổ A4 (210mm × 297mm) • ATS Ready</span>
          <span>Click on text to edit</span>
        </div>
      </div>
    </div>
  );
};
