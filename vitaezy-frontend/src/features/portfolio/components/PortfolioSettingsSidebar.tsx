import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Template, ThemeConfig } from '@/types';
import { Palette, Layout, Settings, Sparkles, ExternalLink, Check } from 'lucide-react';
import { Button } from '@/shared/ui/Button';

interface PortfolioSettingsSidebarProps {
  themeConfig: ThemeConfig;
  onThemeChange: (config: ThemeConfig) => void;
  selectedTemplateId: string;
  onTemplateSelect: (templateId: string) => void;
  templates: Template[];
  slug: string;
  onSlugChange: (slug: string) => void;
  isPublic: boolean;
  onPublicToggle: (isPublic: boolean) => void;
  cvId: string;
  onSave: () => void;
  isSaving: boolean;
}

const fontOptions = [
  { label: 'Inter', value: "'Inter', sans-serif" },
  { label: 'Roboto', value: "'Roboto', sans-serif" },
  { label: 'Open Sans', value: "'Open Sans', sans-serif" },
  { label: 'Plus Jakarta Sans', value: "'Plus Jakarta Sans', sans-serif" },
];

const headingFontOptions = [
  { label: 'Inter (Sans-serif)', value: "'Inter', sans-serif" },
  { label: 'Merriweather (Serif)', value: "'Merriweather', serif" },
  { label: 'Playfair Display (Display)', value: "'Playfair Display', serif" },
  { label: 'Space Grotesk (Tech)', value: "'Space Grotesk', sans-serif" },
];

const colorPresets = [
  {
    name: 'Modern Indigo',
    primary: '#4f46e5',
    secondary: '#06b6d4',
    background: '#ffffff',
    text: '#1f2937',
  },
  {
    name: 'Emerald Minimal',
    primary: '#059669',
    secondary: '#10b981',
    background: '#f8fafc',
    text: '#0f172a',
  },
  {
    name: 'Slate Dark',
    primary: '#38bdf8',
    secondary: '#818cf8',
    background: '#0f172a',
    text: '#f1f5f9',
  },
  {
    name: 'Sunset Rose',
    primary: '#e11d48',
    secondary: '#f59e0b',
    background: '#fffbfb',
    text: '#27272a',
  },
  {
    name: 'Obsidian Code',
    primary: '#10b981',
    secondary: '#6366f1',
    background: '#18181b',
    text: '#fafafa',
  },
];

export const PortfolioSettingsSidebar: React.FC<PortfolioSettingsSidebarProps> = ({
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
  onSave,
  isSaving,
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'theme' | 'template' | 'settings'>('theme');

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

  return (
    <div className="w-96 flex flex-col h-full bg-white border-r border-gray-200 shadow-sm flex-shrink-0">
      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        <button
          onClick={() => setActiveTab('theme')}
          className={`flex-1 py-3 px-2 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
            activeTab === 'theme'
              ? 'border-blue-600 text-blue-600 bg-white'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Palette size={15} /> {t('portfolio.editor.tabTheme', 'Thiết kế')}
        </button>
        <button
          onClick={() => setActiveTab('template')}
          className={`flex-1 py-3 px-2 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
            activeTab === 'template'
              ? 'border-blue-600 text-blue-600 bg-white'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Layout size={15} /> {t('portfolio.editor.tabTemplate', 'Mẫu & Bố cục')}
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex-1 py-3 px-2 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
            activeTab === 'settings'
              ? 'border-blue-600 text-blue-600 bg-white'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Settings size={15} /> {t('portfolio.editor.tabSettings', 'Cài đặt')}
        </button>
      </div>

      {/* Content Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Tab 1: Design / Theme */}
        {activeTab === 'theme' && (
          <div className="space-y-6">
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Sparkles size={14} className="text-amber-500" /> {t('portfolio.editor.colorPresets', 'Bảng màu Preset')}
              </h4>
              <div className="grid grid-cols-1 gap-2">
                {colorPresets.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => applyPreset(preset)}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50/40 transition-all text-left group"
                  >
                    <span className="text-xs font-medium text-gray-800">{preset.name}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: preset.background }} />
                      <span className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.primary }} />
                      <span className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.secondary }} />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">{t('portfolio.editor.customColors', 'Tùy biến màu sắc')}</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="block text-xs font-medium text-gray-600 mb-2">{t('portfolio.editor.primaryColor', 'Chủ đạo (Primary)')}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={themeConfig.primaryColor || '#2563eb'}
                      onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                      className="w-8 h-8 rounded border border-gray-300 cursor-pointer p-0.5"
                    />
                    <span className="text-xs font-mono text-gray-600 uppercase">{themeConfig.primaryColor}</span>
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="block text-xs font-medium text-gray-600 mb-2">{t('portfolio.editor.secondaryColor', 'Phụ trợ (Secondary)')}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={themeConfig.secondaryColor || '#06b6d4'}
                      onChange={(e) => handleColorChange('secondaryColor', e.target.value)}
                      className="w-8 h-8 rounded border border-gray-300 cursor-pointer p-0.5"
                    />
                    <span className="text-xs font-mono text-gray-600 uppercase">{themeConfig.secondaryColor}</span>
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="block text-xs font-medium text-gray-600 mb-2">{t('portfolio.editor.backgroundColor', 'Màu nền')}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={themeConfig.backgroundColor || '#ffffff'}
                      onChange={(e) => handleColorChange('backgroundColor', e.target.value)}
                      className="w-8 h-8 rounded border border-gray-300 cursor-pointer p-0.5"
                    />
                    <span className="text-xs font-mono text-gray-600 uppercase">{themeConfig.backgroundColor}</span>
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="block text-xs font-medium text-gray-600 mb-2">{t('portfolio.editor.textColor', 'Màu chữ')}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={themeConfig.textColor || '#111827'}
                      onChange={(e) => handleColorChange('textColor', e.target.value)}
                      className="w-8 h-8 rounded border border-gray-300 cursor-pointer p-0.5"
                    />
                    <span className="text-xs font-mono text-gray-600 uppercase">{themeConfig.textColor}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5 space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t('portfolio.editor.typography', 'Kiểu chữ & Cỡ chữ')}</h4>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">{t('portfolio.editor.headingFont', 'Phông tiêu đề (Heading)')}</label>
                <select
                  value={themeConfig.headingFontFamily || "'Inter', sans-serif"}
                  onChange={(e) => handleColorChange('headingFontFamily', e.target.value)}
                  className="w-full text-xs rounded-lg border border-gray-300 px-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {headingFontOptions.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">{t('portfolio.editor.bodyFont', 'Phông nội dung (Body)')}</label>
                <select
                  value={themeConfig.fontFamily || "'Inter', sans-serif"}
                  onChange={(e) => handleColorChange('fontFamily', e.target.value)}
                  className="w-full text-xs rounded-lg border border-gray-300 px-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {fontOptions.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">{t('portfolio.editor.fontSize', 'Cỡ chữ cơ bản')}</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['small', 'medium', 'large'] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => handleColorChange('fontSize', size)}
                      className={`py-1.5 text-xs font-medium rounded border capitalize transition-colors ${
                        themeConfig.fontSize === size
                          ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold'
                          : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {size === 'small' ? t('portfolio.editor.sizeSmall', 'Nhỏ') : size === 'medium' ? t('portfolio.editor.sizeMedium', 'Vừa') : t('portfolio.editor.sizeLarge', 'Lớn')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Template Selection */}
        {activeTab === 'template' && (
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{t('portfolio.editor.selectTemplate', 'Chọn Mẫu Portfolio')}</h4>
              <p className="text-xs text-gray-500 mb-3">{t('portfolio.editor.selectTemplateDesc', 'Chuyển đổi giao diện tức thì giữ nguyên toàn bộ dữ liệu CV.')}</p>
            </div>

            <div className="space-y-3">
              {templates.map((tpl) => {
                const isSelected = selectedTemplateId === tpl.id;
                return (
                  <div
                    key={tpl.id}
                    onClick={() => onTemplateSelect(tpl.id)}
                    className={`cursor-pointer rounded-xl border-2 p-3 transition-all flex flex-col gap-2 relative ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/30 shadow-sm'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute top-2 right-2 bg-blue-600 text-white rounded-full p-1 shadow">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-gray-900">{tpl.name}</span>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                        {tpl.category}
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 line-clamp-2">{tpl.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Settings & Publishing */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">{t('portfolio.editor.urlSlug', 'Đường dẫn trang web (Slug)')}</h4>
              <div className="space-y-1.5">
                <div className="flex rounded-lg shadow-sm border border-gray-300 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500">
                  <span className="inline-flex items-center px-2.5 bg-gray-100 text-gray-500 text-xs border-r border-gray-300 font-mono">
                    /p/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => onSlugChange(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs font-mono outline-none"
                    placeholder="my-portfolio"
                  />
                </div>
                <p className="text-[11px] text-gray-500">
                  {t('portfolio.editor.publicUrl', 'Đường dẫn công khai')}: <span className="font-semibold text-gray-700">vitaezy.com/p/{slug || '...'}</span>
                </p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">{t('portfolio.editor.publishingStatus', 'Trạng thái xuất bản')}</h4>
              <div className="flex items-center justify-between p-3 rounded-lg border border-gray-200 bg-gray-50">
                <div>
                  <div className="text-xs font-bold text-gray-900">
                    {isPublic ? t('portfolio.statusPublic', 'Đang Công khai') : t('portfolio.statusPrivate', 'Chế độ Riêng tư')}
                  </div>
                  <div className="text-[11px] text-gray-500">
                    {isPublic ? t('portfolio.statusPublicDesc', 'Ai có link cũng có thể truy cập') : t('portfolio.statusPrivateDesc', 'Chỉ bạn mới có thể xem trước')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onPublicToggle(!isPublic)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isPublic ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isPublic ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{t('portfolio.editor.sourceCv', 'Bản CV nguồn')}</h4>
              <p className="text-xs text-gray-500 mb-3">
                {t('portfolio.editor.sourceCvDesc', 'Nội dung các mục (kinh nghiệm, kỹ năng, dự án) được đồng bộ từ bản CV đã chọn.')}
              </p>
              <a
                href={`/cvs/${cvId}/edit`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-blue-600 font-semibold hover:underline"
              >
                {t('portfolio.editor.openSourceCv', 'Mở trình sửa CV nguồn')} <ExternalLink size={13} />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Footer / Save Action */}
      <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
        <span className="text-[11px] text-gray-500">{t('portfolio.editor.autoUpdateNotice', 'Tự động cập nhật Live Preview')}</span>
        <Button size="sm" onClick={onSave} isLoading={isSaving}>
          {t('portfolio.editor.btnSave', 'Lưu thay đổi')}
        </Button>
      </div>
    </div>
  );
};
