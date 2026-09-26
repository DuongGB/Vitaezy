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
import { ImportCvDropzone } from './ImportCvDropzone';
import { useGuestPortfolioStore } from '../hooks/useGuestPortfolioStore';
import { ParseResult } from '../hooks/usePortfolioImport';
import { 
  Eye, 
  Globe, 
  Check, 
  AlertCircle, 
  Sparkles, 
  ArrowRight, 
  RefreshCw, 
  FileText,
  UploadCloud,
  Layers
} from 'lucide-react';
import { notify } from '@/shared/lib/notify';

interface CreatePortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCvId?: string;
  defaultTemplateId?: string;
}

export type CreationMode = 'existing_cv' | 'import_file' | 'scratch';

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
  const [creationMode, setCreationMode] = useState<CreationMode>('existing_cv');
  const [selectedCvId, setSelectedCvId] = useState<string>('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [slug, setSlug] = useState<string>('');
  const [isPublic, setIsPublic] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | ''>('');
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  // Imported CV Data from File
  const [importedData, setImportedData] = useState<ParseResult | null>(null);
  const [importedFileName, setImportedFileName] = useState<string>('');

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
      setCreationMode(defaultCvId ? 'existing_cv' : (cvs.length > 0 ? 'existing_cv' : 'scratch'));
      setSlug('');
      setIsPublic(true);
      setSelectedCategory('');
      setImportedData(null);
      setImportedFileName('');
    }
  }, [isOpen, defaultCvId, defaultTemplateId, cvs.length]);

  // Fallback to scratch if user has no CVs and existing_cv is active
  useEffect(() => {
    if (!cvsLoading && cvs.length === 0 && creationMode === 'existing_cv') {
      setCreationMode('scratch');
    }
  }, [cvsLoading, cvs.length, creationMode]);

  // Set default template if not chosen yet
  useEffect(() => {
    if (templates.length > 0 && !selectedTemplateId && !defaultTemplateId) {
      const defaultTpl = templates.find((t) => t.isDefault) || templates[0];
      if (defaultTpl) {
        setSelectedTemplateId(defaultTpl.id);
      }
    }
  }, [templates, selectedTemplateId, defaultTemplateId]);

  // Auto-generate slug suggestion
  const handleAutoGenerateSlug = () => {
    let seed = '';
    if (creationMode === 'import_file' && importedData?.personalInfo?.fullName) {
      seed = importedData.personalInfo.fullName;
    } else if (creationMode === 'existing_cv') {
      const selectedCv = cvs.find((c) => c.id === selectedCvId);
      const cvCandidateName = (selectedCv?.personalInfo as any)?.fullName;
      seed = cvCandidateName || selectedCv?.targetPosition || selectedCv?.title || currentUser?.name || 'my-portfolio';
    } else {
      seed = currentUser?.name || 'my-portfolio';
    }
    const autoSlug = slugifyClient(seed || 'my-portfolio');
    setSlug(autoSlug);
  };

  if (!isOpen) return null;

  const selectedCv = cvs.find((c) => c.id === selectedCvId);
  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);

  const handleNext = () => {
    if (step === 1) {
      if (creationMode === 'existing_cv' && !selectedCvId) {
        notify.error(t('portfolio.modal.selectCvWarning', 'Vui lòng chọn một bản CV để tiếp tục'));
        return;
      }
      if (creationMode === 'import_file' && !importedData) {
        notify.error('Vui lòng tải lên tệp CV để trích xuất nội dung trước khi tiếp tục');
        return;
      }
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
    if (creationMode === 'existing_cv' && !selectedCvId) {
      notify.error('Vui lòng chọn bản CV liên kết');
      setStep(1);
      return;
    }

    if (cleanSlug && slugCheckResult && !slugCheckResult.available) {
      notify.error('Đường dẫn này đã được sử dụng. Vui lòng chọn đường dẫn khác');
      return;
    }

    // Build themeConfig payload
    let themeConfigPayload: any = {};
    if (creationMode === 'import_file' && importedData) {
      themeConfigPayload = {
        customName: importedData.personalInfo.fullName,
        customPosition: importedData.personalInfo.targetPosition,
        customBio: importedData.personalInfo.summary,
        customAvatarUrl: importedData.personalInfo.avatarUrl,
        customSections: importedData.sections,
        sourceType: 'CV_IMPORTED',
      };
    } else if (creationMode === 'scratch') {
      themeConfigPayload = {
        sourceType: 'SCRATCH',
      };
    }

    // Guest Mode fallback (if modal opened while unauthenticated)
    if (!currentUser) {
      if (creationMode === 'import_file' && importedData) {
        useGuestPortfolioStore.getState().initFromParsedCv(importedData.sections, importedData.personalInfo, selectedTemplate);
      } else if (selectedTemplate) {
        useGuestPortfolioStore.getState().initFromTemplate(selectedTemplate);
      } else {
        useGuestPortfolioStore.getState().initBlankDraft(templates[0]);
      }
      if (cleanSlug) {
        useGuestPortfolioStore.getState().setSlug(cleanSlug);
      }
      notify.success('Đã khởi tạo bản nháp Portfolio! Đang mở Studio...');
      onClose();
      navigate('/portfolios/studio');
      return;
    }

    const toastId = notify.loading('Đang khởi tạo trang Portfolio...');
    try {
      const newPortfolio = await createPortfolio.mutateAsync({
        cvId: creationMode === 'existing_cv' ? selectedCvId : undefined,
        templateId: selectedTemplateId || undefined,
        slug: cleanSlug || undefined,
        themeConfig: themeConfigPayload,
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

  const isStep1NextDisabled = 
    (creationMode === 'existing_cv' && !selectedCvId) ||
    (creationMode === 'import_file' && !importedData);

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
              { num: 1, label: '1. Dữ liệu nguồn' },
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
          
          {/* STEP 1: Source Data Selection (Tabs: Existing CV, Import File, Scratch) */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  Chọn phương thức khởi tạo Portfolio
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Bạn có thể liên kết CV sẵn có, tải tệp CV lên bằng AI hoặc tự lắp ráp từng components theo ý muốn.
                </p>
              </div>

              {/* Mode Selection Tabs */}
              <div className="flex border-b border-gray-200 gap-1">
                <button
                  type="button"
                  onClick={() => setCreationMode('existing_cv')}
                  className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                    creationMode === 'existing_cv'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <FileText size={14} />
                  <span>Từ CV có sẵn ({cvs.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCreationMode('import_file')}
                  className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                    creationMode === 'import_file'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <UploadCloud size={14} />
                  <span>Tải lên tệp CV</span>
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-blue-100 text-blue-700 font-bold">AI</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCreationMode('scratch')}
                  className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                    creationMode === 'scratch'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Layers size={14} />
                  <span>Tự chỉnh từ Components</span>
                </button>
              </div>

              {/* TAB 1: Existing CV */}
              {creationMode === 'existing_cv' && (
                <div className="space-y-3">
                  {cvsLoading ? (
                    <div className="py-12 text-center text-gray-400 space-y-2">
                      <RefreshCw className="animate-spin w-6 h-6 mx-auto text-blue-600" />
                      <p className="text-xs">{t('portfolio.modal.loadingCvs', 'Đang tải danh sách CV của bạn...')}</p>
                    </div>
                  ) : cvs.length === 0 ? (
                    <div className="text-center py-10 px-4 border-2 border-dashed border-gray-200 rounded-xl space-y-3 bg-gray-50/50">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                        <FileText size={20} />
                      </div>
                      <h4 className="text-sm font-bold text-gray-900">Bạn chưa có bản CV nào đã lưu</h4>
                      <p className="text-xs text-gray-500 max-w-sm mx-auto">
                        Đừng lo! Bạn có thể chọn tab <strong>"Tải lên tệp CV"</strong> hoặc <strong>"Tự chỉnh từ Components"</strong> để tạo Portfolio ngay lập tức.
                      </p>
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setCreationMode('import_file')}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 flex items-center gap-1.5"
                        >
                          <UploadCloud size={13} /> Tải file CV lên
                        </button>
                        <button
                          type="button"
                          onClick={() => setCreationMode('scratch')}
                          className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 text-xs font-medium hover:bg-gray-50 flex items-center gap-1.5"
                        >
                          <Layers size={13} /> Tự tạo components
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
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

              {/* TAB 2: Import from CV File */}
              {creationMode === 'import_file' && (
                <div className="space-y-4">
                  {importedData ? (
                    <div className="p-4 rounded-xl border-2 border-emerald-200 bg-emerald-50/50 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                          <Check size={18} />
                          <span>Đã bóc tách thành công từ: {importedFileName}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setImportedData(null);
                            setImportedFileName('');
                          }}
                          className="text-xs text-gray-500 hover:text-gray-800 underline"
                        >
                          Chọn tệp khác
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs text-gray-700 pt-1">
                        <div>
                          <span className="text-gray-400 block text-[10px] uppercase font-mono">Họ tên nhận diện:</span>
                          <span className="font-semibold">{importedData.personalInfo?.fullName || 'Ứng viên'}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block text-[10px] uppercase font-mono">Số components bóc tách:</span>
                          <span className="font-semibold">{importedData.sections.length} khối nội dung</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <ImportCvDropzone
                      onParsed={(result, fileName) => {
                        setImportedData(result);
                        setImportedFileName(fileName);
                        if (result.personalInfo?.fullName) {
                          setSlug(slugifyClient(result.personalInfo.fullName));
                        }
                      }}
                    />
                  )}
                </div>
              )}

              {/* TAB 3: Scratch / Custom Components */}
              {creationMode === 'scratch' && (
                <div className="p-6 rounded-2xl border border-gray-200 bg-gray-50/50 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                    <Layers size={24} />
                  </div>
                  <h4 className="font-bold text-gray-900 text-sm">Bắt đầu từ Template mẫu & Tự chỉnh từng Components</h4>
                  <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                    Bạn không cần có sẵn CV. Hệ thống sẽ khởi tạo Portfolio với các components mẫu (Hero, Giới thiệu, Dự án, Kinh nghiệm, Kỹ năng...). Bạn có thể tự do thêm, xóa, sửa và đổi thứ tự trực tiếp trong Studio!
                  </p>
                  <div className="pt-2">
                    <Button
                      onClick={() => setStep(2)}
                      className="bg-blue-600 text-white text-xs px-4 py-2 flex items-center gap-1.5 mx-auto"
                    >
                      <span>Tiếp tục chọn mẫu giao diện</span>
                      <ArrowRight size={13} />
                    </Button>
                  </div>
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
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 max-h-[380px] overflow-y-auto pr-1">
                  {templates.map((tpl: Template) => {
                    const isSelected = selectedTemplateId === tpl.id;

                    return (
                      <div
                        key={tpl.id}
                        onClick={() => setSelectedTemplateId(tpl.id)}
                        className={`group border-2 rounded-xl overflow-hidden cursor-pointer transition-all flex flex-col justify-between relative ${
                          isSelected
                            ? 'border-blue-600 shadow-md ring-2 ring-blue-600/20 bg-blue-50/10'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-xs'
                        }`}
                      >
                        {/* Thumbnail View */}
                        <div className="relative aspect-video bg-gray-100 overflow-hidden">
                          <TemplateThumbnail
                            template={tpl}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />

                          {/* Quick Preview Overlay Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewTemplate(tpl);
                            }}
                            className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white hover:bg-black/80 backdrop-blur-xs transition-colors opacity-0 group-hover:opacity-100"
                            title="Xem trước mẫu"
                          >
                            <Eye size={12} />
                          </button>

                          {isSelected && (
                            <div className="absolute top-2 left-2 bg-blue-600 text-white rounded-full p-1 shadow-sm">
                              <Check size={12} strokeWidth={3} />
                            </div>
                          )}
                        </div>

                        {/* Title & Info */}
                        <div className="p-3">
                          <h4 className="font-bold text-xs text-gray-900 group-hover:text-blue-600 transition-colors">
                            {tpl.name}
                          </h4>
                          <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">
                            {tpl.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Settings (Slug & Visibility) */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {t('portfolio.modal.step3Title', 'Thiết lập đường dẫn & quyền riêng tư')}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Đặt đường dẫn duy nhất cho trang Portfolio để bạn có thể chia sẻ trực tiếp với nhà tuyển dụng.
                </p>
              </div>

              {/* Slug Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                  <span>{t('portfolio.modal.slugLabel', 'Đường dẫn cá nhân (URL Slug)')}</span>
                  <button
                    type="button"
                    onClick={handleAutoGenerateSlug}
                    className="text-blue-600 hover:text-blue-700 text-[11px] font-medium flex items-center gap-1"
                  >
                    <RefreshCw size={11} /> {t('portfolio.modal.autoSlug', 'Tự động tạo')}
                  </button>
                </label>

                <div className="relative flex rounded-xl shadow-2xs">
                  <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 text-gray-400 text-xs font-mono">
                    vitaezy.com/p/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="ten-ung-vien"
                    className={`flex-1 min-w-0 block w-full px-3 py-2 text-xs rounded-none rounded-r-xl border focus:outline-none transition-colors font-mono ${
                      cleanSlug && slugCheckResult && !slugCheckResult.available
                        ? 'border-red-300 focus:border-red-500 text-red-900 bg-red-50/20'
                        : 'border-gray-200 focus:border-blue-500 text-gray-900'
                    }`}
                  />
                </div>

                {/* Slug feedback */}
                {cleanSlug && (
                  <div className="flex items-center gap-1.5 text-[11px] pt-0.5">
                    {isCheckingSlug ? (
                      <span className="text-gray-400 flex items-center gap-1">
                        <RefreshCw size={10} className="animate-spin" /> Đang kiểm tra tính khả dụng...
                      </span>
                    ) : slugCheckResult?.available ? (
                      <span className="text-emerald-600 flex items-center gap-1 font-medium">
                        <Check size={12} /> Đường dẫn khả dụng: <strong>/p/{cleanSlug}</strong>
                      </span>
                    ) : (
                      <span className="text-red-500 flex items-center gap-1 font-medium">
                        <AlertCircle size={12} /> Đường dẫn <strong>/p/{cleanSlug}</strong> đã được sử dụng
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Public Visibility Toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200 bg-gray-50/30">
                <div className="space-y-0.5 pr-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                    <Globe size={13} className="text-blue-600" />
                    <span>{t('portfolio.modal.publicToggle', 'Cho phép công khai Portfolio')}</span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    {isPublic
                      ? 'Bất kỳ ai có đường dẫn URL đều có thể xem trang Portfolio của bạn.'
                      : 'Chỉ có bạn mới có thể xem trước nội dung khi đăng nhập.'}
                  </p>
                </div>

                <label className="relative inline-flex items-center cursor-pointer shrink-0">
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
                    <span className="text-gray-400 block text-[10px] uppercase font-mono">Nguồn dữ liệu:</span>
                    <span className="font-semibold text-gray-800 truncate block">
                      {creationMode === 'existing_cv'
                        ? selectedCv?.title || 'CV có sẵn'
                        : creationMode === 'import_file'
                        ? `Tệp CV: ${importedFileName || 'Đã bóc tách'}`
                        : 'Tự chỉnh từ Components (Không có CV)'}
                    </span>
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
                disabled={(step === 1 && isStep1NextDisabled) || (step === 2 && !selectedTemplateId)}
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
