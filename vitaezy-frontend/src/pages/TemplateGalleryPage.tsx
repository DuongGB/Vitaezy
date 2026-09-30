import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useTemplates } from '../features/portfolio/hooks/useTemplates';
import { Template, TemplateCategory } from '@/types';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { CreatePortfolioModal } from '../features/portfolio/components/CreatePortfolioModal';
import { TemplatePreviewModal } from '../features/portfolio/components/TemplatePreviewModal';
import { TemplateThumbnail } from '../features/portfolio/components/TemplateThumbnail';
import { useGuestPortfolioStore } from '../features/portfolio/hooks/useGuestPortfolioStore';
import { 
  Eye, 
  ArrowUpRight, 
  Sparkles, 
  Layers, 
  Moon, 
  Sun 
} from 'lucide-react';

export const TemplateGalleryPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isVi = !i18n.language || i18n.language.startsWith('vi');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | ''>('');
  const [selectedTemplateForCreate, setSelectedTemplateForCreate] = useState<string | null>(null);
  const [previewingTemplate, setPreviewingTemplate] = useState<Template | null>(null);
  
  const { data: templates, isLoading } = useTemplates(selectedCategory || undefined);

  const categories: { label: string; value: TemplateCategory | '' }[] = [
    { label: t('templates.all', 'Tất cả'), value: '' },
    { label: t('templates.tech', 'Công nghệ & Kỹ thuật'), value: 'TECH' },
    { label: t('templates.creative', 'Thiết kế & Sáng tạo'), value: 'CREATIVE' },
    { label: t('templates.business', 'Kinh doanh & Quản lý'), value: 'BUSINESS' },
    { label: t('templates.academic', 'Học thuật & Nghiên cứu'), value: 'ACADEMIC' },
  ];

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'TECH':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'CREATIVE':
        return 'bg-pink-50 text-pink-700 border-pink-200';
      case 'BUSINESS':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'ACADEMIC':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#111111] pb-24">
      {/* HERO SECTION */}
      <section className="pt-20 pb-12 sm:pt-24 sm:pb-16 border-b border-[#EAEAEA] bg-white">
        <div className="max-w-5xl mx-auto px-6 text-center space-y-6">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] font-mono text-[#787774] bg-[#F7F6F3] border border-[#EAEAEA]">
            <Sparkles size={11} className="text-blue-600" />
            <span>[ 02. TEMPLATE ARCHITECTURE & SHOWCASE ]</span>
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif text-[#111111] leading-[1.12] tracking-tight">
            {t('templates.title', 'Thư viện Mẫu CV & Portfolio')}
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-[#787774] max-w-2xl mx-auto leading-relaxed font-normal">
            {t('templates.subtitle', 'Tuyển tập các phong cách thiết kế định hình theo 4 nhóm ngành nghề tiêu biểu. Chuyển đổi giao diện tức thì giữ nguyên toàn bộ dữ liệu CV của bạn.')}
          </p>

          {/* Category Filter Pills */}
          <div className="flex justify-center pt-2 gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`px-4 py-2 rounded-full text-xs font-mono transition-all ${
                  selectedCategory === cat.value
                    ? 'bg-[#111111] text-white shadow-xs font-semibold'
                    : 'bg-[#F7F6F3] text-[#787774] hover:text-[#111111] hover:bg-[#EAEAEA] border border-[#EAEAEA]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TEMPLATES GRID SECTION */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <LoadingSpinner size="lg" className="text-[#111111]" />
            <p className="text-xs font-mono text-[#787774]">{t('templates.loadingTemplates', 'Đang tải danh sách mẫu thiết kế...')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {templates?.map((template: Template) => {
              const isDark = Boolean(template.layoutConfig?.darkMode);
              const layoutType = (template.layoutConfig?.layout as string) || (template.layoutConfig?.type as string) || 'single-column';

              return (
                <div
                  key={template.id}
                  className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden hover:border-[#CCCCCC] hover:shadow-[0_12px_36px_-6px_rgba(0,0,0,0.06)] transition-all duration-200 flex flex-col group"
                >
                  {/* Thumbnail Banner with Live Preview Overlay */}
                  <div 
                    className="h-56 relative overflow-hidden bg-[#F7F6F3] border-b border-[#EAEAEA] cursor-pointer"
                    onClick={() => setPreviewingTemplate(template)}
                  >
                    <TemplateThumbnail template={template} />

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 p-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewingTemplate(template);
                        }}
                        className="px-4 py-2 rounded-full bg-white text-[#111111] text-xs font-medium hover:bg-[#F7F6F3] transition-all flex items-center gap-2 shadow-lg transform translate-y-1 group-hover:translate-y-0 duration-200"
                      >
                        <Eye size={14} className="text-[#111111]" />
                        <span>{t('templates.btnPreview', 'Xem trước')}</span>
                      </button>
                    </div>

                    {/* Category pill top left */}
                    <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
                      <span className={`text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full border shadow-2xs ${getCategoryBadgeClass(template.category)}`}>
                        {template.category}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/95 text-indigo-700 border border-indigo-200 shadow-2xs font-semibold">
                        VI • EN
                      </span>
                    </div>

                    {/* Mode tag top right */}
                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                      {isDark ? (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-900/90 text-cyan-300 border border-slate-700 shadow-2xs flex items-center gap-1">
                          <Moon size={10} /> Dark
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/90 text-gray-700 border border-gray-200 shadow-2xs flex items-center gap-1">
                          <Sun size={10} /> Light
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body details */}
                  <div className="p-5 sm:p-6 flex-grow flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif font-bold text-xl text-[#111111] group-hover:text-blue-600 transition-colors">
                          {isVi ? (template.nameVi || template.name) : template.name}
                        </h3>
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#F7F6F3] text-[#787774] border border-[#EAEAEA] shrink-0">
                          {layoutType === 'two-column' ? t('editor.layoutTwoColumn', '2 Cột') : layoutType === 'masonry' ? 'Bento' : t('editor.layoutSingle', '1 Cột')}
                        </span>
                      </div>

                      <p className="text-xs text-[#787774] leading-relaxed line-clamp-2">
                        {isVi ? (template.descriptionVi || template.description) : template.description}
                      </p>
                    </div>

                    {/* Actions: Dual Button Architecture */}
                    <div className="pt-4 border-t border-[#F7F6F3] grid grid-cols-2 gap-2">
                      {/* Button 1: Preview Modal */}
                      <button
                        type="button"
                        onClick={() => setPreviewingTemplate(template)}
                        className="w-full py-2 px-3 rounded-xl border border-[#EAEAEA] bg-[#FBFBFA] hover:bg-white text-xs font-medium text-[#111111] transition-all flex items-center justify-center gap-1.5 shadow-2xs hover:border-[#CCCCCC]"
                      >
                        <Eye size={13} className="text-[#787774]" />
                        <span>{t('templates.btnPreview', 'Xem trước')}</span>
                      </button>

                      {/* Button 2: Use Template */}
                      <button
                        type="button"
                        onClick={() => {
                          const lang = i18n.language.startsWith('en') ? 'en' : 'vi';
                          if (!isAuthenticated) {
                            useGuestPortfolioStore.getState().initFromTemplate(template, lang);
                            navigate('/portfolios/studio');
                            return;
                          }
                          setSelectedTemplateForCreate(template.id);
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-[#111111] text-white hover:bg-[#2C2C2C] active:scale-[0.98] transition-all text-xs font-medium flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        <span>{t('templates.btnUseTemplate', 'Dùng mẫu này')}</span>
                        <ArrowUpRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {templates?.length === 0 && (
              <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-dashed border-[#EAEAEA] space-y-3">
                <div className="w-10 h-10 rounded-full bg-[#F7F6F3] border border-[#EAEAEA] flex items-center justify-center mx-auto text-[#787774]">
                  <Layers size={18} />
                </div>
                <h3 className="font-serif font-bold text-base text-[#111111]">
                  {t('templates.empty', 'Không tìm thấy mẫu nào trong danh mục này.')}
                </h3>
                <p className="text-xs text-[#787774]">
                  {t('templates.emptyHint', 'Vui lòng chọn danh mục khác hoặc bấm "Tất cả" để xem toàn bộ danh mục mẫu.')}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* INTERACTIVE PREVIEW MODAL */}
      <TemplatePreviewModal
        isOpen={!!previewingTemplate}
        template={previewingTemplate}
        onClose={() => setPreviewingTemplate(null)}
        onUseTemplate={(templateId, selectedTemplate, lang) => {
          const tpl = selectedTemplate || templates?.find((t) => t.id === templateId) || previewingTemplate;
          const chosenLang = lang || (i18n.language.startsWith('en') ? 'en' : 'vi');
          if (!isAuthenticated) {
            if (tpl) {
              useGuestPortfolioStore.getState().initFromTemplate(tpl, chosenLang);
            }
            navigate('/portfolios/studio');
            return;
          }
          setSelectedTemplateForCreate(templateId);
        }}
      />

      {/* CREATE PORTFOLIO MODAL */}
      <CreatePortfolioModal
        isOpen={!!selectedTemplateForCreate}
        onClose={() => setSelectedTemplateForCreate(null)}
        defaultTemplateId={selectedTemplateForCreate || ''}
      />
    </div>
  );
};
