import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Template, CvSummary, TemplateCategory } from '@/types';
import { useTemplates } from '../hooks/useTemplates';
import { usePortfolios, useCreatePortfolio, useCheckSlug } from '../hooks/usePortfolio';
import { useCvList } from '@/features/cv/hooks/useCvList';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { TemplateThumbnail } from './TemplateThumbnail';
import { TemplatePreviewModal } from './TemplatePreviewModal';
import { 
  Eye, 
  Globe, 
  Check, 
  AlertCircle, 
  Sparkles, 
  ArrowRight, 
  RefreshCw, 
  Lock, 
  FileText,
  Plus
} from 'lucide-react';
import { notify } from '@/shared/lib/notify';

interface CreatePortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCvId?: string;
  defaultTemplateId?: string;
}

const slugifyClient = (text: string): string => {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
};

export const CreatePortfolioModal: React.FC<CreatePortfolioModalProps> = ({ 
  isOpen, 
  onClose,
  defaultCvId = '',
  defaultTemplateId = ''
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.user);

  // Form State
  const [step, setStep] = useState<number>(1);
  const [selectedCvId, setSelectedCvId] = useState<string>('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [slug, setSlug] = useState<string>('');
  const [isPublic, setIsPublic] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | ''>('');
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  // Queries
  const { cvs, isLoading: cvsLoading } = useCvList();
  const { data: templates = [], isLoading: templatesLoading } = useTemplates(selectedCategory || undefined);
  const { data: userPortfolios = [] } = usePortfolios();
  const createPortfolio = useCreatePortfolio();

  // Slug check query
  const cleanSlug = useMemo(() => slugifyClient(slug), [slug]);
  const { data: slugCheckResult, isLoading: isCheckingSlug } = useCheckSlug(cleanSlug);

  // Synchronize state when modal opens or defaults change
  useEffect(() => {
    if (isOpen) {
      setSelectedCvId(defaultCvId || '');
      setSelectedTemplateId(defaultTemplateId || '');
      setStep(defaultCvId ? 2 : 1);
      setSlug('');
      setIsPublic(true);
      setSelectedCategory('');
    }
  }, [isOpen, defaultCvId, defaultTemplateId]);

  // Set default template if not chosen yet
  useEffect(() => {
    if (templates.length > 0 && !selectedTemplateId && !defaultTemplateId) {
      const defaultTpl = templates.find((t) => t.isDefault) || templates[0];
      if (defaultTpl) {
        setSelectedTemplateId(defaultTpl.id);
      }
    }
  }, [templates, selectedTemplateId, defaultTemplateId]);

  // Auto-generate slug suggestion when selecting a CV or user
  const handleAutoGenerateSlug = () => {
    const selectedCv = cvs.find((c) => c.id === selectedCvId);
    const cvCandidateName = (selectedCv?.personalInfo as any)?.fullName;
    const seed = cvCandidateName || selectedCv?.targetPosition || selectedCv?.title || currentUser?.name || 'my-portfolio';
    const autoSlug = slugifyClient(seed);
    setSlug(autoSlug);
  };

  if (!isOpen) return null;

  const selectedCv = cvs.find((c) => c.id === selectedCvId);
  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);

  const handleNext = () => {
    if (step === 1 && !selectedCvId) {
      notify.error(t('portfolio.modal.selectCvWarning', 'Vui lòng chọn một bản CV để tiếp tục'));
      return;
    }
    if (step === 2 && !selectedTemplateId) {
      notify.error(t('portfolio.modal.selectTemplateWarning', 'Vui lòng chọn một mẫu giao diện'));
      return;
    }
    if (step === 2 && !slug) {
      handleAutoGenerateSlug();
    }
    setStep((prev) => Math.min(prev + 1, 3));
  };

  const handleCreate = async () => {
    if (!selectedCvId) {
      notify.error('Vui lòng chọn bản CV liên kết');
      setStep(1);
      return;
    }

    if (cleanSlug && slugCheckResult && !slugCheckResult.available) {
      notify.error('Đường dẫn này đã được sử dụng. Vui lòng chọn đường dẫn khác');
      return;
    }

    const toastId = notify.loading('Đang khởi tạo trang Portfolio...');
    try {
      const newPortfolio = await createPortfolio.mutateAsync({
        cvId: selectedCvId,
        templateId: selectedTemplateId || undefined,
        slug: cleanSlug || undefined,
        isPublic,
      });

      notify.success('Tạo Portfolio thành công! Bắt đầu chỉnh sửa giao diện.', { id: toastId });
      onClose();
      if (newPortfolio?.id) {
        navigate(`/portfolios/${newPortfolio.id}/edit`);
      }
    } catch (error: any) {
      const message = error?.response?.data?.detail || error?.response?.data?.message || error?.message || 'Có lỗi xảy ra khi tạo portfolio';
      notify.error(message, { id: toastId });
    }
  };

  const categories: { label: string; value: TemplateCategory | '' }[] = [
    { label: t('templates.all', 'Tất cả'), value: '' },
    { label: 'Tech', value: 'TECH' },
    { label: 'Creative', value: 'CREATIVE' },
    { label: 'Business', value: 'BUSINESS' },
    { label: 'Academic', value: 'ACADEMIC' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col border border-gray-100 overflow-hidden">
        
        {/* Header with Progress Steps */}
        <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-gray-50/50">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide uppercase bg-blue-50 text-blue-700 border border-blue-100 mb-1">
              <Sparkles size={12} /> {t('portfolio.modal.badge', 'Portfolio Builder')}
            </div>
            <h2 className="text-xl font-bold text-gray-900">{t('portfolio.modal.title', 'Tạo Portfolio Mới')}</h2>
          </div>

          {/* Stepper Navigation */}
          <div className="flex items-center gap-2">
            {[
              { num: 1, label: '1. Chọn CV' },
              { num: 2, label: '2. Mẫu giao diện' },
              { num: 3, label: '3. Thiết lập' }
            ].map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => {
                  if (s.num < step) setStep(s.num);
                }}
                disabled={s.num > step}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  step === s.num
                    ? 'bg-blue-600 text-white shadow-xs font-semibold'
                    : step > s.num
                    ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-grow space-y-6">
          
          {/* STEP 1: Select CV */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {t('portfolio.modal.step1Title', 'Chọn một bản CV làm dữ liệu nguồn')}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Portfolio sẽ tự động đồng bộ kinh nghiệm, dự án, kỹ năng từ bản CV bạn lựa chọn.
                </p>
              </div>

              {cvsLoading ? (
                <div className="py-12 text-center text-gray-400 space-y-2">
                  <RefreshCw className="animate-spin w-6 h-6 mx-auto text-blue-600" />
                  <p className="text-xs">{t('portfolio.modal.loadingCvs', 'Đang tải danh sách CV của bạn...')}</p>
                </div>
              ) : cvs.length === 0 ? (
                <div className="text-center py-12 px-4 border-2 border-dashed border-gray-200 rounded-xl space-y-3 bg-gray-50/50">
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                    <FileText size={24} />
                  </div>
                  <h4 className="text-sm font-bold text-gray-900">Bạn chưa có bản CV nào</h4>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto">
                    Portfolio cần ít nhất 1 bản CV để trích xuất thông tin. Hãy tạo CV đầu tiên trước khi thiết kế portfolio nhé!
                  </p>
                  <Button
                    onClick={() => {
                      onClose();
                      navigate('/cvs');
                    }}
                    className="bg-blue-600 text-white text-xs px-4 py-2 flex items-center gap-1.5 mx-auto"
                  >
                    <Plus size={14} /> Tạo CV ngay
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                  {cvs.map((cv: CvSummary) => {
                    const isSelected = selectedCvId === cv.id;
                    const existingPort = userPortfolios.find((p) => p.cvId === cv.id);

                    return (
                      <div
                        key={cv.id}
                        onClick={() => setSelectedCvId(cv.id)}
                        className={`border-2 rounded-xl p-4 cursor-pointer transition-all flex flex-col justify-between relative ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/40 shadow-xs ring-2 ring-blue-600/20'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/60'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <h4 className="font-bold text-sm text-gray-900 line-clamp-1">{cv.title}</h4>
                            <input
                              type="radio"
                              name="cvSelect"
                              checked={isSelected}
                              onChange={() => setSelectedCvId(cv.id)}
                              className="mt-0.5 text-blue-600 focus:ring-blue-500"
                            />
                          </div>
                          
                          <p className="text-xs text-gray-500 mb-3 flex items-center gap-1">
                            <span className="font-medium text-gray-700">{cv.targetPosition || 'Vị trí chung'}</span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-gray-400 pt-2 border-t border-gray-100">
                          <span>{cv.sectionCount || 0} mục nội dung</span>
                          {existingPort ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium text-[10px]">
                              <Globe size={10} /> Đã có Portfolio
                            </span>
                          ) : (
                            <span className="text-blue-600 font-medium">Chưa có Portfolio</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Select Template */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    {t('portfolio.modal.step2Title', 'Chọn phong cách thiết kế')}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Bạn có thể tùy chỉnh màu sắc và font chữ chi tiết sau khi tạo.
                  </p>
                </div>

                {/* Category Pills */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setSelectedCategory(cat.value)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                        selectedCategory === cat.value
                          ? 'bg-gray-900 text-white shadow-2xs font-semibold'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {templatesLoading ? (
                <div className="py-12 text-center text-gray-400 space-y-2">
                  <RefreshCw className="animate-spin w-6 h-6 mx-auto text-blue-600" />
                  <p className="text-xs">{t('portfolio.modal.loadingTemplates', 'Đang tải danh sách mẫu thiết kế...')}</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 max-h-[380px] overflow-y-auto pr-1">
                  {templates.map((template: Template) => {
                    const isSelected = selectedTemplateId === template.id;

                    return (
                      <div
                        key={template.id}
                        onClick={() => setSelectedTemplateId(template.id)}
                        className={`border-2 rounded-xl p-3 cursor-pointer transition-all flex flex-col justify-between group ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/40 shadow-xs ring-2 ring-blue-600/20'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/60'
                        }`}
                      >
                        <div className="h-28 rounded-lg mb-2.5 overflow-hidden border border-gray-100 relative bg-gray-50">
                          <TemplateThumbnail template={template} />
                          
                          {/* Hover preview button */}
                          <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewTemplate(template);
                              }}
                              className="px-2.5 py-1 rounded-full bg-white text-xs font-semibold text-gray-900 shadow-md flex items-center gap-1 hover:bg-gray-100 transition-colors"
                            >
                              <Eye size={12} /> Xem trước
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="min-w-0 pr-1">
                            <h4 className="font-bold text-xs text-gray-900 truncate">{template.name}</h4>
                            <span className="text-[10px] text-gray-400 uppercase font-mono">{template.category}</span>
                          </div>

                          {isSelected && (
                            <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                              <Check size={12} />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Customize Slug & Visibility */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {t('portfolio.modal.step3Title', 'Thiết lập đường dẫn và chế độ hiển thị')}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Tạo một đường dẫn thương hiệu cá nhân để gửi cho nhà tuyển dụng hoặc chia sẻ lên mạng xã hội.
                </p>
              </div>

              {/* Slug Input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-gray-700">
                    {t('portfolio.modal.slugLabel', 'Đường dẫn định danh (Slug)')}
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoGenerateSlug}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1"
                  >
                    <RefreshCw size={11} /> Tự động sinh từ tên
                  </button>
                </div>

                <div className="flex rounded-xl border border-gray-300 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 overflow-hidden shadow-2xs">
                  <span className="inline-flex items-center px-3.5 bg-gray-50 text-gray-500 text-xs font-mono border-r border-gray-200 select-none">
                    vitaezy.com/p/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="ten-ung-vien-portfolio"
                    className="flex-1 px-3 py-2.5 text-xs sm:text-sm text-gray-900 font-mono outline-none"
                  />
                </div>

                {/* Slug Status Feedback */}
                <div className="flex items-center gap-1.5 text-xs pt-1">
                  {isCheckingSlug ? (
                    <span className="text-gray-400 flex items-center gap-1">
                      <RefreshCw className="animate-spin w-3 h-3" /> Đang kiểm tra tính khả dụng...
                    </span>
                  ) : cleanSlug && slugCheckResult ? (
                    slugCheckResult.available ? (
                      <span className="text-emerald-600 flex items-center gap-1 font-medium">
                        <Check size={13} /> Đường dẫn khả dụng: <strong>vitaezy.com/p/{cleanSlug}</strong>
                      </span>
                    ) : (
                      <span className="text-red-600 flex items-center gap-1 font-medium">
                        <AlertCircle size={13} /> Đường dẫn "{cleanSlug}" đã có người sử dụng. Vui lòng thử tên khác.
                      </span>
                    )
                  ) : (
                    <span className="text-gray-400">
                      Chỉ chứa chữ thường không dấu, số và dấu gạch ngang (tối thiểu 3 ký tự).
                    </span>
                  )}
                </div>
              </div>

              {/* Visibility Toggle */}
              <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/60 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isPublic ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'}`}>
                    {isPublic ? <Globe size={20} /> : <Lock size={20} />}
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-gray-900">
                      {isPublic ? 'Chế độ Công khai (Public)' : 'Chế độ Riêng tư (Private)'}
                    </h4>
                    <p className="text-[11px] text-gray-500">
                      {isPublic 
                        ? 'Bất kỳ ai có đường link đều có thể xem trang portfolio của bạn.' 
                        : 'Chỉ bạn mới có quyền xem trước trang này khi đăng nhập.'}
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Summary Card */}
              <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/40 space-y-2 text-xs">
                <h4 className="font-bold text-blue-900 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-blue-600" /> Tóm tắt cấu hình Portfolio
                </h4>
                <div className="grid grid-cols-2 gap-2 text-gray-600 pt-1">
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase font-mono">Bản CV nguồn:</span>
                    <span className="font-semibold text-gray-800 truncate block">{selectedCv?.title || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase font-mono">Giao diện:</span>
                    <span className="font-semibold text-gray-800 truncate block">{selectedTemplate?.name || 'Mặc định'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
          {step > 1 ? (
            <Button 
              variant="outline" 
              onClick={() => setStep((prev) => prev - 1)}
              className="text-xs"
            >
              {t('portfolio.modal.btnBack', 'Quay lại')}
            </Button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={onClose} className="text-xs">
              {t('common.cancel', 'Đóng')}
            </Button>

            {step < 3 ? (
              <Button
                onClick={handleNext}
                disabled={(step === 1 && !selectedCvId) || (step === 2 && !selectedTemplateId)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-5 flex items-center gap-1.5"
              >
                <span>{t('portfolio.modal.btnNext', 'Tiếp tục')}</span>
                <ArrowRight size={13} />
              </Button>
            ) : (
              <Button
                onClick={handleCreate}
                isLoading={createPortfolio.isPending}
                disabled={Boolean(cleanSlug && slugCheckResult && !slugCheckResult.available)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-6 font-semibold shadow-xs"
              >
                {t('portfolio.modal.btnSubmit', 'Khởi tạo Portfolio')}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Template Preview Modal */}
      <TemplatePreviewModal
        isOpen={!!previewTemplate}
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onUseTemplate={(tplId) => {
          setSelectedTemplateId(tplId);
          setPreviewTemplate(null);
        }}
      />
    </div>
  );
};
