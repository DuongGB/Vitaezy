import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Section, SectionType, ThemeConfig } from '@/types';
import { 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  RotateCcw, 
  FileText, 
  User, 
  Briefcase, 
  FolderGit2, 
  GraduationCap, 
  Award, 
  Cpu, 
  Layers, 
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/shared/ui/Button';

interface PortfolioContentEditorProps {
  sections: Section[];
  themeConfig: ThemeConfig;
  onThemeChange: (config: ThemeConfig) => void;
  defaultUserName?: string;
  defaultTargetPosition?: string;
}

export const PortfolioContentEditor: React.FC<PortfolioContentEditorProps> = ({
  sections,
  themeConfig,
  onThemeChange,
  defaultUserName = 'Ứng viên',
  defaultTargetPosition = 'Chuyên gia chuyên môn',
}) => {
  const { t } = useTranslation();
  // Effective sections: use customSections if user has edited, otherwise fallback to CV sections
  const effectiveSections: Section[] = (themeConfig.customSections && themeConfig.customSections.length > 0)
    ? themeConfig.customSections
    : sections;

  const [expandedSectionId, setExpandedSectionId] = useState<string | null>(
    effectiveSections.length > 0 && effectiveSections[0] ? effectiveSections[0].id : null
  );

  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Helper to commit sections changes to themeConfig
  const updateSections = (newSections: Section[]) => {
    onThemeChange({
      ...themeConfig,
      customSections: newSections,
    });
  };

  // 1. Candidate Info Updates
  const handleNameChange = (name: string) => {
    onThemeChange({ ...themeConfig, customName: name });
  };

  const handlePositionChange = (position: string) => {
    onThemeChange({ ...themeConfig, customPosition: position });
  };

  const handleBioChange = (bio: string) => {
    onThemeChange({ ...themeConfig, customBio: bio });
  };

  const handleEmailChange = (email: string) => {
    onThemeChange({
      ...themeConfig,
      customEmail: email,
      customTexts: {
        ...(themeConfig.customTexts || {}),
        contact_email: email,
      },
    });
  };

  // 2. Section Title Update
  const handleSectionTitleChange = (sectionId: string, newTitle: string) => {
    const updated = effectiveSections.map((s) => 
      s.id === sectionId ? { ...s, title: newTitle } : s
    );
    updateSections(updated);
  };

  // 3. Section Text/Summary Update (for text-based sections)
  const handleSectionTextChange = (sectionId: string, text: string) => {
    const updated = effectiveSections.map((s) => {
      if (s.id === sectionId) {
        return {
          ...s,
          content: {
            ...s.content,
            text,
            summary: text,
          },
        };
      }
      return s;
    });
    updateSections(updated);
  };

  // Data field normalizers for polymorphic CV data
  const getItemTitle = (item: any) => 
    item.title || item.position || item.role || item.name || item.degree || '';

  const getItemSubtitle = (item: any) => 
    item.subtitle || item.company || item.organization || item.institution || item.school || '';

  const getItemDate = (item: any) => 
    item.date || item.duration || (item.startDate ? (item.endDate ? `${item.startDate} - ${item.endDate}` : `${item.startDate} - Hiện tại`) : '') || item.year || '';

  const getItemDescription = (item: any) => 
    item.description !== undefined ? item.description : (item.summary !== undefined ? item.summary : '');

  const getItemTags = (item: any) => {
    if (Array.isArray(item.tags)) return item.tags.join(', ');
    if (Array.isArray(item.skills)) return item.skills.join(', ');
    if (Array.isArray(item.technologies)) return item.technologies.join(', ');
    return '';
  };

  // 4. Item Field Update (Synchronizes across polymorphic fields)
  const handleItemFieldChange = (
    sectionId: string, 
    itemIndex: number, 
    field: 'title' | 'subtitle' | 'date' | 'description' | 'tags', 
    value: any
  ) => {
    const updated = effectiveSections.map((s) => {
      if (s.id !== sectionId) return s;
      const currentItems = Array.isArray(s.content?.items) 
        ? [...(s.content.items as any[])] 
        : [];

      if (!currentItems[itemIndex]) return s;

      const itemToUpdate = { ...currentItems[itemIndex] };

      if (field === 'title') {
        itemToUpdate.title = value;
        if (itemToUpdate.position !== undefined) itemToUpdate.position = value;
        if (itemToUpdate.role !== undefined) itemToUpdate.role = value;
        if (itemToUpdate.name !== undefined) itemToUpdate.name = value;
        if (itemToUpdate.degree !== undefined) itemToUpdate.degree = value;
      } else if (field === 'subtitle') {
        itemToUpdate.subtitle = value;
        if (itemToUpdate.company !== undefined) itemToUpdate.company = value;
        if (itemToUpdate.organization !== undefined) itemToUpdate.organization = value;
        if (itemToUpdate.institution !== undefined) itemToUpdate.institution = value;
        if (itemToUpdate.school !== undefined) itemToUpdate.school = value;
      } else if (field === 'date') {
        itemToUpdate.date = value;
        if (itemToUpdate.duration !== undefined) itemToUpdate.duration = value;
      } else if (field === 'description') {
        itemToUpdate.description = value;
        if (itemToUpdate.summary !== undefined) itemToUpdate.summary = value;
      } else if (field === 'tags') {
        const list = typeof value === 'string'
          ? value.split(',').map((x: string) => x.trim()).filter(Boolean)
          : value;
        itemToUpdate.tags = list;
        if (itemToUpdate.skills !== undefined) itemToUpdate.skills = list;
        if (itemToUpdate.technologies !== undefined) itemToUpdate.technologies = list;
      }

      currentItems[itemIndex] = itemToUpdate;

      return {
        ...s,
        content: {
          ...s.content,
          items: currentItems,
        },
      };
    });
    updateSections(updated);
  };


  // 5. Add New Item to a Section
  const handleAddItem = (sectionId: string, type: SectionType) => {
    const updated = effectiveSections.map((s) => {
      if (s.id !== sectionId) return s;
      const currentItems = Array.isArray(s.content?.items) 
        ? [...(s.content.items as any[])] 
        : [];

      let newItem: any = {
        id: `custom-item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        title: 'Mục mới',
      };

      if (type === 'EXPERIENCE') {
        newItem = {
          ...newItem,
          title: 'Vị trí công việc mới',
          subtitle: 'Tên công ty / Tổ chức',
          date: '2023 - Hiện tại',
          description: 'Mô tả trách nhiệm và thành tựu nổi bật...',
        };
      } else if (type === 'PROJECT') {
        newItem = {
          ...newItem,
          title: 'Dự án mới',
          subtitle: 'Vai trò: Lead Developer',
          date: '2024',
          description: 'Mô tả dự án, giải pháp kiến trúc và kết quả đạt được.',
          tags: ['React', 'TypeScript', 'TailwindCSS'],
        };
      } else if (type === 'EDUCATION') {
        newItem = {
          ...newItem,
          title: 'Ngành học / Chuyên ngành',
          subtitle: 'Trường Đại học / Học viện',
          date: '2019 - 2023',
          description: 'GPA, giải thưởng hoặc các chứng chỉ học thuật...',
        };
      } else if (type === 'SKILL') {
        newItem = {
          ...newItem,
          title: 'Kỹ năng mới',
          subtitle: 'Thành thạo / Nâng cao',
        };
      } else if (type === 'CERTIFICATION') {
        newItem = {
          ...newItem,
          title: 'Tên chứng chỉ quốc tế',
          subtitle: 'Tổ chức cấp (AWS, Google, Coursera...)',
          date: '2024',
        };
      } else {
        newItem = {
          ...newItem,
          title: 'Tiêu đề mục',
          subtitle: 'Phụ đề',
          description: 'Chi tiết nội dung...',
        };
      }

      return {
        ...s,
        content: {
          ...s.content,
          items: [...currentItems, newItem],
        },
      };
    });

    updateSections(updated);
    setExpandedSectionId(sectionId);
  };

  // 6. Delete Item from Section
  const handleDeleteItem = (sectionId: string, itemIndex: number) => {
    const updated = effectiveSections.map((s) => {
      if (s.id !== sectionId) return s;
      const currentItems = Array.isArray(s.content?.items) 
        ? (s.content.items as any[]).filter((_, idx) => idx !== itemIndex)
        : [];

      return {
        ...s,
        content: {
          ...s.content,
          items: currentItems,
        },
      };
    });
    updateSections(updated);
  };


  // 7. Add Brand New Section
  const handleAddNewSection = (type: SectionType) => {
    const newId = `section-${type.toLowerCase()}-${Date.now()}`;
    const titlesMap: Record<SectionType, string> = {
      EXPERIENCE: 'Kinh nghiệm làm việc',
      PROJECT: 'Dự án tiêu biểu',
      SKILL: 'Kỹ năng chuyên môn',
      EDUCATION: 'Học vấn & Bằng cấp',
      CERTIFICATION: 'Chứng chỉ chuyên môn',
      GALLERY: 'Hình ảnh & Dự án',
      CUSTOM: 'Mục tùy chỉnh',
    };

    const newSection: Section = {
      id: newId,
      type,
      title: titlesMap[type] || 'Khối nội dung mới',
      content: {
        items: [
          {
            id: `item-${Date.now()}`,
            title: `Tiêu đề mục đầu tiên`,
            subtitle: 'Phụ đề / Tổ chức',
            description: 'Nội dung chi tiết...',
          },
        ],
      },
      orderIndex: effectiveSections.length,
      visible: true,
    };

    updateSections([...effectiveSections, newSection]);
    setExpandedSectionId(newId);
    setShowAddMenu(false);
  };

  // 8. Delete Entire Section
  const handleDeleteSection = (sectionId: string) => {
    const updated = effectiveSections.filter((s) => s.id !== sectionId);
    updateSections(updated);
    if (expandedSectionId === sectionId) {
      setExpandedSectionId(updated.length > 0 && updated[0] ? updated[0].id : null);
    }

  };

  // 9. Reset All Customizations back to original CV data
  const handleResetToCv = () => {
    onThemeChange({
      ...themeConfig,
      customSections: undefined,
      customName: undefined,
      customPosition: undefined,
      customBio: undefined,
    });
    setShowResetConfirm(false);
  };

  const getSectionIcon = (type: SectionType) => {
    switch (type) {
      case 'EXPERIENCE': return <Briefcase size={14} className="text-blue-500" />;
      case 'PROJECT': return <FolderGit2 size={14} className="text-emerald-500" />;
      case 'EDUCATION': return <GraduationCap size={14} className="text-amber-500" />;
      case 'SKILL': return <Cpu size={14} className="text-purple-500" />;
      case 'CERTIFICATION': return <Award size={14} className="text-rose-500" />;
      default: return <Layers size={14} className="text-gray-500" />;
    }
  };

  const hasCustomEdits = Boolean(
    themeConfig.customSections ||
    themeConfig.customName ||
    themeConfig.customPosition ||
    themeConfig.customBio
  );

  const getDisplaySectionTitle = (title: string): string => {
    if (themeConfig.templateLang === 'en') {
      const lower = (title || '').toLowerCase().trim();
      if (lower.includes('dự án') || lower.includes('project')) return 'Featured Projects';
      if (lower.includes('kinh nghiệm') || lower.includes('experience')) return 'Work Experience';
      if (lower.includes('kỹ năng') || lower.includes('skill')) return 'Core Capabilities';
      if (lower.includes('học vấn') || lower.includes('education') || lower.includes('bằng cấp')) return 'Education & Credentials';
      if (lower.includes('chứng chỉ') || lower.includes('certificat')) return 'Certifications';
      if (lower.includes('giải thưởng') || lower.includes('award')) return 'Honors & Awards';
    }
    return title;
  };

  return (
    <div className="space-y-6 animate-fade-in text-gray-800 text-xs">
      
      {/* ========================================================================= */}
      {/* 1. CANDIDATE PROFILE IDENTITY (Header info)                              */}
      {/* ========================================================================= */}
      <div className="bg-gray-50/80 rounded-2xl border border-gray-200/90 p-4 space-y-3.5 shadow-2xs">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
            <User size={13} className="text-blue-600" />
            <span>{t('portfolio.editor.candidateInfoTitle', 'Thông tin cá nhân (Header)')}</span>
          </h4>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 font-mono font-medium shrink-0">Header & Bio</span>
        </div>

        {/* Candidate Name */}
        <div className="space-y-1">
          <label className="block text-[11px] font-medium text-gray-600">
            {t('portfolio.editor.candidateName', 'Họ tên ứng viên')}
          </label>
          <input
            type="text"
            value={themeConfig.customName !== undefined ? themeConfig.customName : defaultUserName}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder={defaultUserName}
            className="w-full text-xs rounded-xl border border-gray-300 px-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-2xs"
          />
        </div>

        {/* Candidate Target Position / Headline */}
        <div className="space-y-1">
          <label className="block text-[11px] font-medium text-gray-600">
            {t('portfolio.editor.candidatePosition', 'Chức danh / Định hướng công việc')}
          </label>
          <input
            type="text"
            value={themeConfig.customPosition !== undefined ? themeConfig.customPosition : defaultTargetPosition}
            onChange={(e) => handlePositionChange(e.target.value)}
            placeholder={defaultTargetPosition}
            className="w-full text-xs rounded-xl border border-gray-300 px-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-2xs"
          />
        </div>

        {/* Candidate Bio / Summary */}
        <div className="space-y-1">
          <label className="block text-[11px] font-medium text-gray-600">
            {t('portfolio.editor.candidateBio', 'Giới thiệu bản thân (Bio ngắn)')}
          </label>
          <textarea
            value={themeConfig.customBio || ''}
            onChange={(e) => handleBioChange(e.target.value)}
            placeholder={t('portfolio.editor.bioPlaceholder', 'Viết một đoạn giới thiệu ấn tượng về kinh nghiệm, thế mạnh và đam mê công nghệ của bạn...')}
            rows={3}
            className="w-full text-xs rounded-xl border border-gray-300 p-2.5 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-2xs resize-y"
          />
        </div>

        {/* Candidate Contact Email */}
        <div className="space-y-1">
          <label className="block text-[11px] font-medium text-gray-600">
            {t('portfolio.editor.candidateEmail', 'Email liên hệ')}
          </label>
          <input
            type="email"
            value={themeConfig.customEmail !== undefined ? themeConfig.customEmail : (themeConfig.customTexts?.['contact_email'] || 'contact@vitaezy.io')}
            onChange={(e) => handleEmailChange(e.target.value)}
            placeholder="contact@vitaezy.io"
            className="w-full text-xs rounded-xl border border-gray-300 px-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-2xs font-mono"
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. SECTIONS & ITEMS EDITING                                               */}
      {/* ========================================================================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
            <FileText size={13} className="text-emerald-600" />
            <span>{t('portfolio.editor.sectionsContentTitle', 'Nội dung từng khối')} ({effectiveSections.length})</span>
          </h4>

          {hasCustomEdits && (
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="text-[11px] text-amber-700 hover:text-amber-800 flex items-center gap-1 font-medium bg-amber-50 hover:bg-amber-100/80 px-2 py-0.5 rounded-lg border border-amber-200 transition-colors cursor-pointer"
              title={t('portfolio.editor.resetToCv', 'Khôi phục CV')}
            >
              <RotateCcw size={11} />
              <span>{t('portfolio.editor.resetToCv', 'Khôi phục CV')}</span>
            </button>
          )}
        </div>

        {/* Reset Confirmation Dialog Modal */}
        {showResetConfirm && (
          <div className="p-3 bg-amber-50/90 border border-amber-300 rounded-xl space-y-2 animate-fade-in">
            <div className="flex items-start gap-2">
              <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[11px] text-amber-900 leading-relaxed">
                {t('portfolio.editor.resetConfirmTitle', 'Bạn có chắc chắn muốn xóa tất cả chỉnh sửa văn bản và khôi phục lại 100% dữ liệu gốc từ CV?')}
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-2.5 py-1 text-[11px] font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                {t('portfolio.editor.cancel', 'Hủy bỏ')}
              </button>
              <button
                type="button"
                onClick={handleResetToCv}
                className="px-2.5 py-1 text-[11px] font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-2xs"
              >
                {t('portfolio.editor.confirmReset', 'Đồng ý khôi phục')}
              </button>
            </div>
          </div>
        )}

        {/* Section Accordions */}
        <div className="space-y-2.5">
          {effectiveSections.map((section, secIdx) => {
            const isExpanded = expandedSectionId === section.id;
            const items: any[] = Array.isArray(section.content?.items) 
              ? (section.content.items as any[]) 
              : [];
            const hasText = typeof section.content?.summary === 'string' || typeof section.content?.text === 'string';

            return (
              <div 
                key={section.id} 
                className={`rounded-2xl border transition-all overflow-hidden ${
                  isExpanded 
                    ? 'border-blue-400/80 bg-white ring-2 ring-blue-500/10 shadow-sm' 
                    : 'border-gray-200 bg-gray-50/50 hover:border-gray-300'
                }`}
              >
                {/* Accordion Header */}
                <div 
                  onClick={() => setExpandedSectionId(isExpanded ? null : section.id)}
                  className="p-3 flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="p-1 rounded-lg bg-gray-100/90 shrink-0">
                      {getSectionIcon(section.type)}
                    </span>
                    <span className="font-bold text-gray-900 truncate">
                      {getDisplaySectionTitle(section.title) || `${t('portfolio.editor.sectionFallback', 'Khối')} ${secIdx + 1}`}
                    </span>
                    <span className="text-[10px] font-mono text-gray-400 shrink-0">
                      ({items.length > 0 ? t('portfolio.editor.itemCount', { count: items.length, defaultValue: `${items.length} mục` }) : t('portfolio.editor.textOnly', 'Văn bản')})
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSection(section.id);
                      }}
                      className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title={t('portfolio.editor.deleteSection', 'Xóa khối này')}
                    >
                      <Trash2 size={13} />
                    </button>

                    <span className="text-gray-400 p-1">
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </span>
                  </div>
                </div>

                {/* Accordion Expanded Body */}
                {isExpanded && (
                  <div className="p-3.5 border-t border-gray-100 bg-white space-y-4">
                    {/* Section Title Input */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-medium text-gray-600">
                        {t('portfolio.editor.sectionTitleLabel', 'Tiêu đề hiển thị của khối')}
                      </label>
                      <input
                        type="text"
                        value={section.title}
                        onChange={(e) => handleSectionTitleChange(section.id, e.target.value)}
                        placeholder={getDisplaySectionTitle(section.title)}
                        className="w-full text-xs font-semibold rounded-xl border border-gray-300 px-3 py-1.5 focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>

                    {/* Simple Text/Summary field if section is summary-based */}
                    {hasText && items.length === 0 && (
                      <div className="space-y-1">
                        <label className="block text-[11px] font-medium text-gray-600">
                          {t('portfolio.editor.sectionTextLabel', 'Nội dung văn bản')}
                        </label>
                        <textarea
                          value={(section.content?.summary || section.content?.text || '') as string}
                          onChange={(e) => handleSectionTextChange(section.id, e.target.value)}
                          rows={4}
                          className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:ring-2 focus:ring-blue-500 outline-none resize-y"
                        />
                      </div>
                    )}

                    {/* Items List */}
                    {items.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-[11px] font-medium text-gray-500">
                          <span>{t('portfolio.editor.itemsList', 'Danh sách các mục:')}</span>
                          <span className="font-mono">{t('portfolio.editor.itemCount', { count: items.length, defaultValue: `${items.length} mục` })}</span>
                        </div>

                        {items.map((item, itmIdx) => {
                          const itemTitle = getItemTitle(item);
                          const itemSubtitle = getItemSubtitle(item);
                          const itemDate = getItemDate(item);
                          const itemDescription = getItemDescription(item);
                          const itemTags = getItemTags(item);

                          return (
                            <div 
                              key={item.id || `item-${section.id}-${itmIdx}`}
                              className="p-3 bg-gray-50/70 rounded-xl border border-gray-200/80 space-y-2 relative group hover:border-gray-300 transition-colors"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] text-gray-400">
                                  #{itmIdx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteItem(section.id, itmIdx)}
                                  className="text-gray-400 hover:text-red-600 hover:bg-red-50 p-1 rounded transition-colors"
                                  title={t('portfolio.editor.deleteItem', 'Xóa mục này')}
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>

                              {/* Item Title */}
                              <div>
                                <input
                                  type="text"
                                  value={itemTitle}
                                  onChange={(e) => handleItemFieldChange(section.id, itmIdx, 'title', e.target.value)}
                                  placeholder={t('portfolio.editor.itemTitlePlaceholder', 'Tiêu đề (VD: Senior Engineer / Dự án E-commerce / Kỹ năng...)')}
                                  className="w-full text-xs font-bold rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 focus:border-blue-500 outline-none"
                                />
                              </div>

                              {/* Item Subtitle & Date (2 columns) */}
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={itemSubtitle}
                                  onChange={(e) => handleItemFieldChange(section.id, itmIdx, 'subtitle', e.target.value)}
                                  placeholder={t('portfolio.editor.itemSubtitlePlaceholder', 'Phụ đề / Công ty / Trường...')}
                                  className="text-[11px] rounded-lg border border-gray-200 bg-white px-2 py-1 focus:border-blue-500 outline-none text-gray-700"
                                />
                                <input
                                  type="text"
                                  value={itemDate}
                                  onChange={(e) => handleItemFieldChange(section.id, itmIdx, 'date', e.target.value)}
                                  placeholder={t('portfolio.editor.itemDatePlaceholder', 'Thời gian (VD: 2022 - 2024)')}
                                  className="text-[11px] rounded-lg border border-gray-200 bg-white px-2 py-1 focus:border-blue-500 outline-none text-gray-700"
                                />
                              </div>

                              {/* Item Description (Multi-line bullet points) */}
                              <div>
                                <textarea
                                  value={itemDescription}
                                  onChange={(e) => handleItemFieldChange(section.id, itmIdx, 'description', e.target.value)}
                                  placeholder={t('portfolio.editor.itemDescPlaceholder', 'Chi tiết mô tả, thành tích (hỗ trợ - gạch đầu dòng, **in đậm**, [link](url))...')}
                                  rows={2}
                                  className="w-full text-[11px] rounded-lg border border-gray-200 bg-white p-2 focus:border-blue-500 outline-none resize-y"
                                />
                              </div>

                              {/* Item Tags / Skills / Tech */}
                              {(section.type === 'SKILL' || section.type === 'PROJECT' || itemTags !== '') && (
                                <div>
                                  <input
                                    type="text"
                                    value={itemTags}
                                    onChange={(e) => handleItemFieldChange(section.id, itmIdx, 'tags', e.target.value)}
                                    placeholder={t('portfolio.editor.itemTagsPlaceholder', 'Tags / Kỹ năng (cách nhau bởi dấu phẩy, VD: React, Node.js, Docker)')}
                                    className="w-full text-[10px] font-mono rounded-lg border border-gray-200 bg-white px-2 py-1 text-gray-600 focus:border-blue-500 outline-none"
                                  />
                                </div>
                              )}
                            </div>
                          );
                        })}

                      </div>
                    )}

                    {/* Add Item Button */}
                    <button
                      type="button"
                      onClick={() => handleAddItem(section.id, section.type)}
                      className="w-full py-2 border-2 border-dashed border-gray-200 hover:border-blue-400 hover:bg-blue-50/30 rounded-xl text-blue-600 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Plus size={13} strokeWidth={2.5} />
                      <span>{t('portfolio.editor.addItem', 'Thêm mục vào khối này')}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* 3. ADD NEW BLOCK MENU                                                     */}
        {/* ========================================================================= */}
        <div className="pt-2">
          {!showAddMenu ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAddMenu(true)}
              className="w-full py-2.5 rounded-xl border border-gray-300 hover:border-gray-400 bg-white text-gray-700 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-2xs transition-all"
            >
              <Plus size={14} />
              <span>{t('portfolio.editor.addNewSection', 'Thêm khối nội dung mới vào Portfolio')}</span>
            </Button>
          ) : (
            <div className="p-3.5 bg-gray-50/90 rounded-2xl border border-gray-200 space-y-2.5 animate-fade-in shadow-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 text-xs flex items-center gap-1">
                  <Sparkles size={13} className="text-amber-500" />
                  <span>{t('portfolio.editor.selectSectionType', 'Chọn loại khối muốn thêm')}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddMenu(false)}
                  className="text-gray-400 hover:text-gray-600 text-xs"
                >
                  {t('portfolio.editor.close', 'Đóng')}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleAddNewSection('EXPERIENCE')}
                  className="p-2.5 bg-white border border-gray-200 hover:border-blue-500 rounded-xl text-left flex items-center gap-2 hover:bg-blue-50/30 transition-all shadow-2xs"
                >
                  <Briefcase size={14} className="text-blue-500 shrink-0" />
                  <div>
                    <div className="font-bold text-gray-900 text-[11px]">{t('cv.sections.experience', 'Kinh nghiệm')}</div>
                    <div className="text-[10px] text-gray-400">{t('addSectionModal.descExperience', 'Công việc, chức vụ')}</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleAddNewSection('PROJECT')}
                  className="p-2.5 bg-white border border-gray-200 hover:border-emerald-500 rounded-xl text-left flex items-center gap-2 hover:bg-emerald-50/30 transition-all shadow-2xs"
                >
                  <FolderGit2 size={14} className="text-emerald-500 shrink-0" />
                  <div>
                    <div className="font-bold text-gray-900 text-[11px]">{t('cv.sections.projects', 'Dự án')}</div>
                    <div className="text-[10px] text-gray-400">{t('addSectionModal.descProjects', 'Sản phẩm, code repo')}</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleAddNewSection('SKILL')}
                  className="p-2.5 bg-white border border-gray-200 hover:border-purple-500 rounded-xl text-left flex items-center gap-2 hover:bg-purple-50/30 transition-all shadow-2xs"
                >
                  <Cpu size={14} className="text-purple-500 shrink-0" />
                  <div>
                    <div className="font-bold text-gray-900 text-[11px]">{t('cv.sections.skills', 'Kỹ năng')}</div>
                    <div className="text-[10px] text-gray-400">{t('addSectionModal.descSkills', 'Tech stack, tools')}</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleAddNewSection('EDUCATION')}
                  className="p-2.5 bg-white border border-gray-200 hover:border-amber-500 rounded-xl text-left flex items-center gap-2 hover:bg-amber-50/30 transition-all shadow-2xs"
                >
                  <GraduationCap size={14} className="text-amber-500 shrink-0" />
                  <div>
                    <div className="font-bold text-gray-900 text-[11px]">{t('cv.sections.education', 'Học vấn')}</div>
                    <div className="text-[10px] text-gray-400">{t('addSectionModal.descEducation', 'Bằng cấp, trường học')}</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleAddNewSection('CERTIFICATION')}
                  className="p-2.5 bg-white border border-gray-200 hover:border-rose-500 rounded-xl text-left flex items-center gap-2 hover:bg-rose-50/30 transition-all shadow-2xs"
                >
                  <Award size={14} className="text-rose-500 shrink-0" />
                  <div>
                    <div className="font-bold text-gray-900 text-[11px]">{t('cv.sections.certifications', 'Chứng chỉ')}</div>
                    <div className="text-[10px] text-gray-400">{t('addSectionModal.descCertifications', 'Chứng nhận chuyên môn')}</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleAddNewSection('CUSTOM')}
                  className="p-2.5 bg-white border border-gray-200 hover:border-indigo-500 rounded-xl text-left flex items-center gap-2 hover:bg-indigo-50/30 transition-all shadow-2xs"
                >
                  <Layers size={14} className="text-indigo-500 shrink-0" />
                  <div>
                    <div className="font-bold text-gray-900 text-[11px]">{t('cv.sections.custom', 'Tùy chỉnh')}</div>
                    <div className="text-[10px] text-gray-400">{t('addSectionModal.descCustom', 'Khối tự do khác')}</div>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
