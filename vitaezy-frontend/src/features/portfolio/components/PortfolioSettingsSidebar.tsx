import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Template, ThemeConfig, TemplateCategory, Section } from '@/types';
import { 
  Palette, 
  Layout, 
  Sparkles, 
  ExternalLink, 
  Check, 
  Globe, 
  Lock, 
  Sliders,
  Type,
  CheckCircle2,
  Layers,
  FileText
} from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import { PortfolioSectionOutline } from './PortfolioSectionOutline';
import { PortfolioContentEditor } from './PortfolioContentEditor';

interface PortfolioSettingsSidebarProps {
  sections?: Section[];
  themeConfig: ThemeConfig;
  onThemeChange: (config: ThemeConfig) => void;
  selectedTemplateId: string;
  onTemplateSelect: (templateId: string) => void;
  templates: Template[];
  slug: string;
  onSlugChange: (slug: string) => void;
  isPublic: boolean;
  onPublicToggle: (isPublic: boolean) => void;
  cvId?: string | null;
  cvTitle?: string | null;
  userName?: string;
  targetPosition?: string;
  onSave: () => void;
  isSaving: boolean;
  isDirty?: boolean;
}

const fontOptions = [
  { label: 'Inter (Hiện đại, Sạch sẽ)', value: "'Inter', sans-serif" },
  { label: 'Plus Jakarta Sans (Tinh tế)', value: "'Plus Jakarta Sans', sans-serif" },
  { label: 'Roboto (Cổ điển)', value: "'Roboto', sans-serif" },
  { label: 'Open Sans (Thân thiện)', value: "'Open Sans', sans-serif" },
];

const headingFontOptions = [
  { label: 'Inter (Sans-serif Chuẩn)', value: "'Inter', sans-serif" },
  { label: 'Plus Jakarta Sans (Display)', value: "'Plus Jakarta Sans', sans-serif" },
  { label: 'Space Grotesk (Tech / Hacker)', value: "'Space Grotesk', sans-serif" },
  { label: 'Merriweather (Serif Biên tập)', value: "'Merriweather', serif" },
  { label: 'Playfair Display (Serif Sang trọng)', value: "'Playfair Display', serif" },
];

const colorPresets = [
  {
    name: 'Modern Indigo',
    desc: 'Chuyên nghiệp & Hiện đại',
    primary: '#4f46e5',
    secondary: '#06b6d4',
    background: '#ffffff',
    text: '#1f2937',
  },
  {
    name: 'Linear Slate',
    desc: 'Tối giản & Đậm chất Tech',
    primary: '#38bdf8',
    secondary: '#818cf8',
    background: '#0f172a',
    text: '#f8fafc',
  },
  {
    name: 'Emerald Minimal',
    desc: 'Thanh lịch & Tươi sáng',
    primary: '#059669',
    secondary: '#10b981',
    background: '#f8fafc',
    text: '#0f172a',
  },
  {
    name: 'Obsidian Dark',
    desc: 'Chế độ tối cho Kỹ sư',
    primary: '#10b981',
    secondary: '#6366f1',
    background: '#18181b',
    text: '#fafafa',
  },
  {
    name: 'Boutique Rose',
    desc: 'Nghệ thuật & Sáng tạo',
    primary: '#e11d48',
    secondary: '#f59e0b',
    background: '#fffbfb',
    text: '#27272a',
  },
  {
    name: 'Corporate Navy',
    desc: 'Kinh doanh & Quản trị',
    primary: '#1e40af',
    secondary: '#3b82f6',
    background: '#ffffff',
    text: '#111827',
  },
];

export const PortfolioSettingsSidebar: React.FC<PortfolioSettingsSidebarProps> = ({
  sections = [],
  themeConfig,
  onThemeChange,
  selectedTemplateId,
  onTemplateSelect,
  templates,
  slug,
  onSlugChange,
  isPublic,
  onPublicToggle,
  cvId,
  cvTitle,
  userName,
  targetPosition,
  onSave,
  isSaving,
  isDirty = false,
}) => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<'content' | 'layout' | 'theme' | 'template' | 'settings'>('content');
  const [categoryFilter, setCategoryFilter] = useState<TemplateCategory | ''>('');
  
  // Tab scroll restoration
  const scrollPositionsRef = useRef<Record<string, number>>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleTabChange = (newTab: 'content' | 'layout' | 'theme' | 'template' | 'settings') => {
    if (scrollContainerRef.current) {
      scrollPositionsRef.current[activeTab] = scrollContainerRef.current.scrollTop;
    }
    setActiveTab(newTab);
    requestAnimationFrame(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = scrollPositionsRef.current[newTab] || 0;
      }
    });
  };

  const handleColorChange = (key: keyof ThemeConfig, val: string) => {
    onThemeChange({ ...themeConfig, [key]: val });
  };

  const applyPreset = (preset: typeof colorPresets[0]) => {
    onThemeChange({
      ...themeConfig,
      primaryColor: preset.primary,
      secondaryColor: preset.secondary,
      backgroundColor: preset.background,
      textColor: preset.text,
    });
  };

  const categories: { label: string; value: TemplateCategory | '' }[] = [
    { label: 'Tất cả', value: '' },
    { label: 'Tech', value: 'TECH' },
    { label: 'Creative', value: 'CREATIVE' },
    { label: 'Business', value: 'BUSINESS' },
    { label: 'Academic', value: 'ACADEMIC' },
  ];

  const filteredTemplates = categoryFilter
    ? templates.filter((tpl) => tpl.category === categoryFilter)
    : templates;

  return (
    <div className="w-[390px] sm:w-[420px] flex flex-col h-full bg-white border-r border-gray-200 shadow-sm flex-shrink-0 z-10 select-none">
      
      {/* Studio Header Segmented Tabs */}
      <div className="p-2.5 sm:p-3 border-b border-gray-100 bg-gray-50/70 shrink-0">
        <div className="grid grid-cols-5 gap-1 bg-gray-200/70 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => handleTabChange('content')}
            className={`py-1.5 px-0.5 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all ${
              activeTab === 'content'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900 hover:bg-white/50'
            }`}
            title={t('portfolio.editor.tabContent', 'Nội dung')}
          >
            <FileText size={14} className={activeTab === 'content' ? 'text-blue-600' : ''} />
            <span className="text-[10px] sm:text-[11px] font-semibold leading-tight truncate max-w-full">
              {t('portfolio.editor.tabContent', 'Nội dung')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('layout')}
            className={`py-1.5 px-0.5 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all ${
              activeTab === 'layout'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900 hover:bg-white/50'
            }`}
            title={t('portfolio.editor.tabLayout', 'Bố cục')}
          >
            <Layers size={14} className={activeTab === 'layout' ? 'text-blue-600' : ''} />
            <span className="text-[10px] sm:text-[11px] font-semibold leading-tight truncate max-w-full">
              {t('portfolio.editor.tabLayout', 'Bố cục')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('theme')}
            className={`py-1.5 px-0.5 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all ${
              activeTab === 'theme'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900 hover:bg-white/50'
            }`}
            title={t('portfolio.editor.tabTheme', 'Giao diện')}
          >
            <Palette size={14} className={activeTab === 'theme' ? 'text-blue-600' : ''} />
            <span className="text-[10px] sm:text-[11px] font-semibold leading-tight truncate max-w-full">
              {t('portfolio.editor.tabTheme', 'Giao diện')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('template')}
            className={`py-1.5 px-0.5 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all ${
              activeTab === 'template'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900 hover:bg-white/50'
            }`}
            title={t('portfolio.editor.tabTemplate', 'Mẫu')}
          >
            <Layout size={14} className={activeTab === 'template' ? 'text-blue-600' : ''} />
            <span className="text-[10px] sm:text-[11px] font-semibold leading-tight truncate max-w-full">
              {t('portfolio.editor.tabTemplate', 'Mẫu')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('settings')}
            className={`py-1.5 px-0.5 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all ${
              activeTab === 'settings'
                ? 'bg-white text-gray-900 shadow-xs'
                : 'text-gray-500 hover:text-gray-900 hover:bg-white/50'
            }`}
            title={t('portfolio.editor.tabSettings', 'Cài đặt')}
          >
            <Sliders size={14} className={activeTab === 'settings' ? 'text-blue-600' : ''} />
            <span className="text-[10px] sm:text-[11px] font-semibold leading-tight truncate max-w-full">
              {t('portfolio.editor.tabSettings', 'Cài đặt')}
            </span>
          </button>
        </div>
      </div>

      {/* Inspector Scrollable Body with ref */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-5 pb-16 space-y-6">
        
        {/* ================= TAB 0: CONTENT & TEXT CUSTOMIZATION ================= */}
        {activeTab === 'content' && (
          <PortfolioContentEditor
            sections={sections}
            themeConfig={themeConfig}
            onThemeChange={onThemeChange}
            defaultUserName={userName}
            defaultTargetPosition={targetPosition}
          />
        )}

        {/* ================= TAB 1: LAYOUT & SECTIONS (DRAG AND DROP) ================= */}
        {activeTab === 'layout' && (
          <PortfolioSectionOutline
            sections={sections}
            themeConfig={themeConfig}
            onThemeChange={onThemeChange}
          />
        )}

        {/* ================= TAB 2: THEME & DESIGN ================= */}
        {activeTab === 'theme' && (
          <div className="space-y-6 animate-fade-in">
            {/* Curated Presets */}
            <div>

              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={13} className="text-amber-500" />
                  <span>{t('portfolio.editor.colorPresets', 'Bảng màu tuyển chọn')}</span>
                </h4>
                <span className="text-[10px] text-gray-400 font-mono">6 presets</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {colorPresets.map((preset) => {
                  const isActive =
                    themeConfig.primaryColor === preset.primary &&
                    themeConfig.backgroundColor === preset.background;

                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between h-20 ${
                        isActive
                          ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/20 shadow-xs'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/60'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-bold text-gray-900 truncate pr-1">{preset.name}</span>
                        {isActive && (
                          <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                            <Check size={10} strokeWidth={3} />
                          </span>
                        )}
                      </div>

                      {/* Swatch Pill */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <span
                          className="w-5 h-5 rounded-full border border-black/10 shadow-2xs shrink-0"
                          style={{ backgroundColor: preset.background }}
                          title={t('portfolio.editor.backgroundColor', 'Màu nền')}
                        />
                        <span
                          className="w-5 h-5 rounded-full border border-black/10 shadow-2xs shrink-0"
                          style={{ backgroundColor: preset.primary }}
                          title={t('portfolio.editor.primaryColor', 'Chủ đạo')}
                        />
                        <span
                          className="w-5 h-5 rounded-full border border-black/10 shadow-2xs shrink-0"
                          style={{ backgroundColor: preset.secondary }}
                          title={t('portfolio.editor.secondaryColor', 'Phụ trợ')}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Color Tokens */}
            <div className="border-t border-gray-100 pt-5 space-y-3">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                {t('portfolio.editor.customColors', 'Tùy biến bảng màu')}
              </h4>

              <div className="grid grid-cols-2 gap-2.5">
                {/* Primary Color */}
                <div className="p-2.5 bg-gray-50/80 rounded-xl border border-gray-200 flex flex-col gap-1.5">
                  <span className="text-[11px] font-medium text-gray-500">{t('portfolio.editor.primaryColor', 'Màu chủ đạo')}</span>
                  <div className="flex items-center gap-2">
                    <label className="relative cursor-pointer">
                      <input
                        type="color"
                        value={themeConfig.primaryColor || '#2563eb'}
                        onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                        className="sr-only"
                      />
                      <span
                        className="w-7 h-7 rounded-lg border border-gray-300 block shadow-2xs hover:scale-105 transition-transform"
                        style={{ backgroundColor: themeConfig.primaryColor || '#2563eb' }}
                      />
                    </label>
                    <input
                      type="text"
                      value={themeConfig.primaryColor || '#2563eb'}
                      onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                      className="w-full text-xs font-mono text-gray-800 bg-white border border-gray-200 rounded px-1.5 py-1 uppercase outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Secondary Color */}
                <div className="p-2.5 bg-gray-50/80 rounded-xl border border-gray-200 flex flex-col gap-1.5">
                  <span className="text-[11px] font-medium text-gray-500">{t('portfolio.editor.secondaryColor', 'Màu phụ trợ')}</span>
                  <div className="flex items-center gap-2">
                    <label className="relative cursor-pointer">
                      <input
                        type="color"
                        value={themeConfig.secondaryColor || '#06b6d4'}
                        onChange={(e) => handleColorChange('secondaryColor', e.target.value)}
                        className="sr-only"
                      />
                      <span
                        className="w-7 h-7 rounded-lg border border-gray-300 block shadow-2xs hover:scale-105 transition-transform"
                        style={{ backgroundColor: themeConfig.secondaryColor || '#06b6d4' }}
                      />
                    </label>
                    <input
                      type="text"
                      value={themeConfig.secondaryColor || '#06b6d4'}
                      onChange={(e) => handleColorChange('secondaryColor', e.target.value)}
                      className="w-full text-xs font-mono text-gray-800 bg-white border border-gray-200 rounded px-1.5 py-1 uppercase outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Background Color */}
                <div className="p-2.5 bg-gray-50/80 rounded-xl border border-gray-200 flex flex-col gap-1.5">
                  <span className="text-[11px] font-medium text-gray-500">{t('portfolio.editor.backgroundColor', 'Màu nền trang')}</span>
                  <div className="flex items-center gap-2">
                    <label className="relative cursor-pointer">
                      <input
                        type="color"
                        value={themeConfig.backgroundColor || '#ffffff'}
                        onChange={(e) => handleColorChange('backgroundColor', e.target.value)}
                        className="sr-only"
                      />
                      <span
                        className="w-7 h-7 rounded-lg border border-gray-300 block shadow-2xs hover:scale-105 transition-transform"
                        style={{ backgroundColor: themeConfig.backgroundColor || '#ffffff' }}
                      />
                    </label>
                    <input
                      type="text"
                      value={themeConfig.backgroundColor || '#ffffff'}
                      onChange={(e) => handleColorChange('backgroundColor', e.target.value)}
                      className="w-full text-xs font-mono text-gray-800 bg-white border border-gray-200 rounded px-1.5 py-1 uppercase outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Text Color */}
                <div className="p-2.5 bg-gray-50/80 rounded-xl border border-gray-200 flex flex-col gap-1.5">
                  <span className="text-[11px] font-medium text-gray-500">{t('portfolio.editor.textColor', 'Màu chữ chính')}</span>
                  <div className="flex items-center gap-2">
                    <label className="relative cursor-pointer">
                      <input
                        type="color"
                        value={themeConfig.textColor || '#111827'}
                        onChange={(e) => handleColorChange('textColor', e.target.value)}
                        className="sr-only"
                      />
                      <span
                        className="w-7 h-7 rounded-lg border border-gray-300 block shadow-2xs hover:scale-105 transition-transform"
                        style={{ backgroundColor: themeConfig.textColor || '#111827' }}
                      />
                    </label>
                    <input
                      type="text"
                      value={themeConfig.textColor || '#111827'}
                      onChange={(e) => handleColorChange('textColor', e.target.value)}
                      className="w-full text-xs font-mono text-gray-800 bg-white border border-gray-200 rounded px-1.5 py-1 uppercase outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Typography Section */}
            <div className="border-t border-gray-100 pt-5 space-y-4">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <Type size={14} className="text-gray-500" />
                <span>{t('portfolio.editor.typography', 'Kiểu chữ & Phông chữ')}</span>
              </h4>

              {/* Heading Font */}
              <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-700">
                  {t('portfolio.editor.headingFont', 'Phông tiêu đề (Heading)')}
                </label>
                <select
                  value={themeConfig.headingFontFamily || "'Inter', sans-serif"}
                  onChange={(e) => handleColorChange('headingFontFamily', e.target.value)}
                  className="w-full text-xs rounded-xl border border-gray-300 px-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-2xs"
                >
                  {headingFontOptions.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>

              {/* Body Font */}
              <div className="space-y-1">
                <label className="block text-xs font-medium text-gray-700">
                  {t('portfolio.editor.bodyFont', 'Phông nội dung (Body)')}
                </label>
                <select
                  value={themeConfig.fontFamily || "'Inter', sans-serif"}
                  onChange={(e) => handleColorChange('fontFamily', e.target.value)}
                  className="w-full text-xs rounded-xl border border-gray-300 px-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-2xs"
                >
                  {fontOptions.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>

              {/* Base Font Size */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-gray-700">
                  {t('portfolio.editor.fontSize', 'Cỡ chữ cơ bản')}
                </label>
                <div className="grid grid-cols-3 gap-2 bg-gray-100/80 p-1 rounded-xl">
                  {(['small', 'medium', 'large'] as const).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => handleColorChange('fontSize', size)}
                      className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                        themeConfig.fontSize === size
                          ? 'bg-white text-gray-900 shadow-xs'
                          : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      {size === 'small' ? `${t('portfolio.editor.sizeSmall', 'Nhỏ')} (14px)` : size === 'medium' ? `${t('portfolio.editor.sizeMedium', 'Vừa')} (16px)` : `${t('portfolio.editor.sizeLarge', 'Lớn')} (18px)`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: TEMPLATE & LAYOUT ================= */}
        {activeTab === 'template' && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-1">
                {t('portfolio.editor.selectTemplate', 'Chọn Mẫu Portfolio')}
              </h4>
              <p className="text-xs text-gray-500">
                {t('portfolio.editor.selectTemplateDesc', 'Chuyển đổi giao diện tức thì, toàn bộ thông tin CV được giữ nguyên.')}
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategoryFilter(cat.value)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                    categoryFilter === cat.value
                      ? 'bg-gray-900 text-white shadow-2xs font-semibold'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Template List */}
            <div className="space-y-3">
              {filteredTemplates.map((tpl) => {
                const isSelected = selectedTemplateId === tpl.id;
                const isDark = Boolean(tpl.layoutConfig?.darkMode);
                const layoutType = (tpl.layoutConfig?.layout as string) || (tpl.layoutConfig?.type as string) || 'single-column';

                return (
                  <div
                    key={tpl.id}
                    onClick={() => onTemplateSelect(tpl.id)}
                    className={`cursor-pointer rounded-2xl border-2 p-3.5 transition-all flex flex-col gap-2 relative ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/40 shadow-xs ring-2 ring-blue-600/20'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/60 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-gray-900">
                            {!i18n.language || i18n.language.startsWith('vi') ? (tpl.nameVi || tpl.name) : tpl.name}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
                            VI • EN
                          </span>
                          {isDark && (
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-900 text-cyan-300">
                              Dark
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] uppercase font-mono text-gray-400 tracking-wider">
                          {tpl.category} • {layoutType === 'two-column' ? t('editor.layoutTwoColumn', '2 Cột') : layoutType === 'masonry' ? 'Bento Grid' : t('editor.layoutSingle', '1 Cột')}
                        </span>
                      </div>

                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                      {!i18n.language || i18n.language.startsWith('vi') ? (tpl.descriptionVi || tpl.description) : tpl.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 3: SETTINGS & PUBLISHING ================= */}
        {activeTab === 'settings' && (
          <div className="space-y-6 animate-fade-in">
            {/* Slug Configuration */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                {t('portfolio.editor.urlSlug', 'Đường dẫn trang web (Slug)')}
              </h4>
              
              <div className="flex rounded-xl border border-gray-300 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 shadow-2xs">
                <span className="inline-flex items-center px-3 bg-gray-50 text-gray-500 text-xs border-r border-gray-200 font-mono select-none">
                  vitaezy.com/p/
                </span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => onSlugChange(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs font-mono outline-none text-gray-900"
                  placeholder="my-portfolio"
                />
              </div>

              <p className="text-[11px] text-gray-500">
                {t('portfolio.editor.directLinkPrefix', 'Đường dẫn trực tiếp:')} <strong className="text-gray-800 font-mono">vitaezy.com/p/{slug || '...'}</strong>
              </p>
            </div>

            {/* Template Content Language Selector */}
            <div className="border-t border-gray-100 pt-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Ngôn ngữ hiển thị Portfolio
                </h4>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold border border-blue-200">
                  {themeConfig.templateLang === 'en' ? '🇬🇧 ENGLISH' : '🇻🇳 TIẾNG VIỆT'}
                </span>
              </div>

              <p className="text-[11px] text-gray-500 leading-relaxed">
                Ngôn ngữ nội dung bản Portfolio này độc lập với ngôn ngữ giao diện web của bạn.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onThemeChange({ ...themeConfig, templateLang: 'vi' })}
                  className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                    (themeConfig.templateLang || 'vi') === 'vi'
                      ? 'bg-blue-50/80 border-blue-400 text-blue-700 font-bold shadow-2xs'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span>🇻🇳</span>
                  <span>Bản Tiếng Việt</span>
                </button>

                <button
                  type="button"
                  onClick={() => onThemeChange({ ...themeConfig, templateLang: 'en' })}
                  className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                    themeConfig.templateLang === 'en'
                      ? 'bg-blue-50/80 border-blue-400 text-blue-700 font-bold shadow-2xs'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span>🇬🇧</span>
                  <span>English Version</span>
                </button>
              </div>
            </div>

            {/* Publishing Status Toggle */}
            <div className="border-t border-gray-100 pt-5 space-y-3">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                {t('portfolio.editor.publishingStatus', 'Trạng thái xuất bản')}
              </h4>

              <div className={`p-4 rounded-xl border transition-all flex items-center justify-between ${
                isPublic ? 'border-emerald-200 bg-emerald-50/50' : 'border-gray-200 bg-gray-50/80'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isPublic ? 'bg-emerald-600 text-white shadow-xs' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {isPublic ? <Globe size={18} /> : <Lock size={18} />}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-900">
                      {isPublic ? t('portfolio.editor.publicStatusActive', 'Đang Công khai (Public)') : t('portfolio.editor.publicStatusInactive', 'Chế độ Riêng tư (Private)')}
                    </h5>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {isPublic
                        ? t('portfolio.statusPublicDesc', 'Bất kỳ ai có đường link đều có thể xem trang.')
                        : t('portfolio.statusPrivateDesc', 'Chỉ bạn mới có thể xem trang khi đăng nhập.')}
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => onPublicToggle(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>
            </div>

            {/* Linked CV Source */}
            <div className="border-t border-gray-100 pt-5 space-y-3">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                {t('portfolio.editor.sourceCv', 'Bản CV nguồn đồng bộ')}
              </h4>

              <div className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/60 space-y-2">
                <div className="text-xs">
                  <span className="text-gray-400 block text-[10px] uppercase font-mono">{t('cvList.createModal.titleLabel', 'Tiêu đề CV')}:</span>
                  <span className="font-bold text-gray-900 truncate block">{cvTitle || t('portfolio.editor.linkedCv', 'Bản CV liên kết')}</span>
                </div>

                <p className="text-[11px] text-gray-500 leading-relaxed">
                  {t('portfolio.editor.sourceCvDesc', 'Các mục nội dung (kinh nghiệm, kỹ năng, dự án) được tự động nạp từ bản CV này.')}
                </p>

                <a
                  href={`/cvs/${cvId}/edit`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-blue-600 font-semibold hover:text-blue-800 transition-colors pt-1"
                >
                  <span>{t('portfolio.editor.openSourceCv', 'Chỉnh sửa nội dung bản CV này')}</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom Actions */}
      <div className="p-4 border-t border-gray-200 bg-gray-50/90 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1.5 text-xs">
          {isDirty ? (
            <span className="flex items-center gap-1 text-amber-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>{t('portfolio.editor.unsavedBadge', 'Chưa lưu')} (Ctrl+S)</span>
            </span>
          ) : (
            <span className="flex items-center gap-1 text-emerald-600 font-medium">
              <CheckCircle2 size={13} />
              <span>{t('common.saved', 'Đã lưu')}</span>
            </span>
          )}
        </div>

        <Button
          size="sm"
          onClick={onSave}
          isLoading={isSaving}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-5 shadow-xs font-semibold"
        >
          {t('portfolio.editor.btnSave', 'Lưu thay đổi')}
        </Button>
      </div>
    </div>
  );
};
