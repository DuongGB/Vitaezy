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
import { getTemplateSampleData } from '../utils/templateSampleData';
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
  Layers,
  Languages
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
  const { t, i18n } = useTranslation();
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
  const [selectedTemplateLang, setSelectedTemplateLang] = useState<'vi' | 'en'>(() => {
    return i18n.language.startsWith('en') ? 'en' : 'vi';
  });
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
      const initialMode: CreationMode = defaultCvId
        ? 'existing_cv'
        : (cvs.length > 0 ? 'existing_cv' : 'scratch');
      setCreationMode(initialMode);
      setSlug('');
      setIsPublic(true);
      setSelectedCategory('');
      setImportedData(null);
      setImportedFileName('');
    }
  }, [isOpen, defaultCvId, defaultTemplateId, cvs.length]);

  // Safe tab selection handler to prevent flash UI on empty tabs
  const handleSelectMode = (mode: CreationMode) => {
    if (mode === creationMode) return;

    if (mode === 'existing_cv') {
      if (cvsLoading) {
        notify.info(t('portfolio.modal.toastSyncingCvs', 'Đang đồng bộ danh sách CV của bạn, vui lòng đợi trong giây lát...'));
        return;
      }
      if (cvs.length === 0) {
        notify.info(
          t('portfolio.modal.toastNoCvs', 'Bạn chưa có bản CV nào được lưu trong hệ thống. Hãy chọn "Tải lên tệp CV" hoặc "Tự chỉnh từ Components" để bắt đầu nhé!'),
          { duration: 4000 }
        );
        return; // Prevent tab switch to eliminate flash UI
      }
    }

    setCreationMode(mode);
  };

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
        notify.error(t('portfolio.modal.toastUploadCvPrompt', 'Vui lòng tải lên tệp CV để trích xuất nội dung trước khi tiếp tục'));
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
      notify.error(t('portfolio.modal.toastLinkCvPrompt', 'Vui lòng chọn bản CV liên kết'));
      setStep(1);
      return;
    }

    if (cleanSlug && slugCheckResult && !slugCheckResult.available) {
      notify.error(t('portfolio.modal.toastSlugTaken', 'Đường dẫn này đã được sử dụng. Vui lòng chọn đường dẫn khác'));
      return;
    }

    // Build themeConfig payload
    const chosenLang = selectedTemplateLang || (i18n.language.startsWith('en') ? 'en' : 'vi');
    let themeConfigPayload: any = {
      templateLang: chosenLang,
    };

    if (creationMode === 'existing_cv' && selectedCv) {
      if (chosenLang === 'en') {
        const rawSections = (selectedCv as any).sections || [];
        const customSectionsOverride = rawSections.map((s: any) => {
          const lower = (s.title || '').toLowerCase().trim();
          let enTitle = s.title;
          if (lower.includes('dự án') || lower.includes('project')) enTitle = 'Featured Projects';
          else if (lower.includes('kinh nghiệm') || lower.includes('experience')) enTitle = 'Work Experience';
          else if (lower.includes('kỹ năng') || lower.includes('skill')) enTitle = 'Core Capabilities';
          else if (lower.includes('học vấn') || lower.includes('education') || lower.includes('bằng cấp')) enTitle = 'Education & Credentials';
          return {
            ...s,
            title: enTitle,
          };
        });
        if (customSectionsOverride.length > 0) {
          themeConfigPayload.customSections = customSectionsOverride;
        }
      }
    } else if (creationMode === 'import_file' && importedData) {
      const finalSections = chosenLang === 'en'
        ? importedData.sections.map((s) => {
            const lower = (s.title || '').toLowerCase().trim();
            let enTitle = s.title;
            if (lower.includes('dự án') || lower.includes('project')) enTitle = 'Featured Projects';
            else if (lower.includes('kinh nghiệm') || lower.includes('experience')) enTitle = 'Work Experience';
            else if (lower.includes('kỹ năng') || lower.includes('skill')) enTitle = 'Core Capabilities';
            else if (lower.includes('học vấn') || lower.includes('education') || lower.includes('bằng cấp')) enTitle = 'Education & Credentials';
            return {
              ...s,
              title: enTitle,
            };
          })
        : importedData.sections;

      themeConfigPayload = {
        templateLang: chosenLang,
        customName: importedData.personalInfo.fullName,
        customPosition: importedData.personalInfo.targetPosition,
        customBio: importedData.personalInfo.summary,
        customAvatarUrl: importedData.personalInfo.avatarUrl,
        customSections: finalSections,
        sourceType: 'CV_IMPORTED',
      };
    } else if (creationMode === 'scratch') {
      if (selectedTemplate) {
        const sample = getTemplateSampleData(selectedTemplate, chosenLang);
        themeConfigPayload = {
          ...sample.themeConfig,
          templateLang: chosenLang,
          sourceType: 'SCRATCH',
          customName: sample.userName,
          customPosition: sample.targetPosition,
          customAvatarUrl: sample.userAvatar,
          customSections: sample.sections,
          sectionOrder: sample.sections.map((s) => s.id),
        };
      } else {
        themeConfigPayload = {
          sourceType: 'SCRATCH',
          templateLang: chosenLang,
        };
      }
    }

    // Guest Mode fallback (if modal opened while unauthenticated)
    if (!currentUser) {
      if (creationMode === 'import_file' && importedData) {
        useGuestPortfolioStore.getState().initFromParsedCv(importedData.sections, importedData.personalInfo, selectedTemplate);
      } else if (selectedTemplate) {
        useGuestPortfolioStore.getState().initFromTemplate(selectedTemplate, chosenLang);
      } else {
        useGuestPortfolioStore.getState().initBlankDraft(templates[0]);
      }
      if (cleanSlug) {
        useGuestPortfolioStore.getState().setSlug(cleanSlug);
      }
      notify.success(t('portfolio.modal.toastDraftCreated', 'Đã khởi tạo bản nháp Portfolio! Đang mở Studio...'));
      onClose();
      navigate('/portfolios/studio');
      return;
    }

    const toastId = notify.loading(t('portfolio.modal.toastCreating', 'Đang khởi tạo trang Portfolio...'));
    try {
      const newPortfolio = await createPortfolio.mutateAsync({
        cvId: creationMode === 'existing_cv' ? selectedCvId : undefined,
        templateId: selectedTemplateId || undefined,
        slug: cleanSlug || undefined,
        themeConfig: themeConfigPayload,
        isPublic,
      });

      notify.success(t('portfolio.modal.toastSuccess', 'Tạo Portfolio thành công! Bắt đầu chỉnh sửa giao diện.'), { id: toastId });
      onClose();
      if (newPortfolio?.id) {
        navigate(`/portfolios/${newPortfolio.id}/edit`);
      }
    } catch (error: any) {
      const message = error?.response?.data?.detail || error?.response?.data?.message || error?.message || t('common.errorOccurred', 'Có lỗi xảy ra');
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
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl h-[620px] max-h-[92vh] flex flex-col border border-gray-100 overflow-hidden">
        
        {/* Header with Progress Steps */}
        <div className="px-6 py-4.5 border-b border-gray-100 flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-gray-50/50 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide uppercase bg-blue-50 text-blue-700 border border-blue-100 mb-1">
              <Sparkles size={12} /> {t('portfolio.modal.badge', 'Portfolio Builder')}
            </div>
            <h2 className="text-xl font-bold text-gray-900">{t('portfolio.modal.title', 'Tạo Portfolio Mới')}</h2>
          </div>

          {/* Stepper Navigation */}
          <div className="flex items-center gap-2">
            {[
              { num: 1, label: t('portfolio.modal.step1', '1. Dữ liệu nguồn') },
              { num: 2, label: t('portfolio.modal.step2', '2. Mẫu giao diện') },
              { num: 3, label: t('portfolio.modal.step3', '3. Thiết lập') }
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

        {/* Modal Body - Fixed height with flex-1 to prevent any layout shift across steps and tabs */}
        <div className="p-6 overflow-y-auto flex-1 min-h-0 flex flex-col space-y-4">
          
          {/* STEP 1: Source Data Selection (Tabs: Existing CV, Import File, Scratch) */}
          {step === 1 && (
            <div className="flex-1 flex flex-col min-h-0 space-y-4 animate-fade-in">
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {t('portfolio.modal.step1Title', 'Chọn phương thức khởi tạo Portfolio')}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {t('portfolio.modal.step1Desc', 'Bạn có thể liên kết CV sẵn có, tải tệp CV lên bằng AI hoặc tự lắp ráp từng components theo ý muốn.')}
                </p>
              </div>

              {/* Mode Selection Tabs */}
              <div className="flex border-b border-gray-200 gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSelectMode('existing_cv')}
                  className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                    creationMode === 'existing_cv'
                      ? 'border-blue-600 text-blue-600'
                      : cvs.length === 0 && !cvsLoading
                      ? 'border-transparent text-gray-400 hover:text-gray-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                  title={cvs.length === 0 && !cvsLoading ? t('portfolio.modal.noCvsTitle', 'Chưa có bản CV nào được lưu') : undefined}
                >
                  <FileText size={14} />
                  <span>{t('portfolio.modal.tabFromCv', 'Từ CV có sẵn')}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    cvs.length > 0
                      ? creationMode === 'existing_cv' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                      : 'bg-gray-100 text-gray-400'
                  }`}>
                    {cvs.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectMode('import_file')}
                  className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                    creationMode === 'import_file'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <UploadCloud size={14} />
                  <span>{t('portfolio.modal.tabUpload', 'Tải lên tệp CV')}</span>
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-blue-100 text-blue-700 font-bold">AI</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectMode('scratch')}
                  className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                    creationMode === 'scratch'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Layers size={14} />
                  <span>{t('portfolio.modal.tabScratch', 'Tự chỉnh từ Components')}</span>
                </button>
              </div>

              {/* TAB 1: Existing CV */}
              {creationMode === 'existing_cv' && (
                <div className="flex-1 flex flex-col min-h-0 space-y-3">
                  {cvsLoading ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-gray-400 space-y-2 min-h-[300px]">
                      <RefreshCw className="animate-spin w-6 h-6 mx-auto text-blue-600" />
                      <p className="text-xs">{t('portfolio.modal.loadingCvs', 'Đang tải danh sách CV của bạn...')}</p>
                    </div>
                  ) : cvs.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 border-2 border-dashed border-gray-200 rounded-xl space-y-3 bg-gray-50/50 min-h-[300px]">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                        <FileText size={20} />
                      </div>
                      <h4 className="text-sm font-bold text-gray-900">{t('portfolio.modal.noCvsTitle', 'Bạn chưa có bản CV nào đã lưu')}</h4>
                      <p className="text-xs text-gray-500 max-w-sm mx-auto">
                        {t('portfolio.modal.noCvsDesc', 'Đừng lo! Bạn có thể chọn tab "Tải lên tệp CV" hoặc "Tự chỉnh từ Components" để tạo Portfolio ngay lập tức.')}
                      </p>
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleSelectMode('import_file')}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 flex items-center gap-1.5 cursor-pointer"
                        >
                          <UploadCloud size={13} /> {t('portfolio.modal.uploadBtn', 'Tải file CV lên')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectMode('scratch')}
                          className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 text-xs font-medium hover:bg-gray-50 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Layers size={13} /> {t('portfolio.modal.scratchBtn', 'Tự tạo components')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 min-h-0 max-h-[330px] overflow-y-auto pr-1">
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
                                <span className="font-medium text-gray-700">{cv.targetPosition || t('portfolio.modal.defaultPosition', 'Vị trí chung')}</span>
                              </p>
                            </div>

                            <div className="flex items-center justify-between text-[11px] text-gray-400 pt-2 border-t border-gray-100">
                              <span>{cv.sectionCount || 0} {t('portfolio.modal.sectionsCount', 'mục nội dung')}</span>
                              {existingPort ? (
                                <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium text-[10px]">
                                  <Globe size={10} /> {t('portfolio.modal.hasPortfolio', 'Đã có Portfolio')}
                                </span>
                              ) : (
                                <span className="text-blue-600 font-medium">{t('portfolio.modal.noPortfolio', 'Chưa có Portfolio')}</span>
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
                <div className="flex-1 flex flex-col min-h-0 space-y-4">
                  {importedData ? (
                    <div className="flex-1 min-h-[300px] p-5 rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-emerald-200/60 pb-3">
                          <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                            <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                              <Check size={16} strokeWidth={2.5} />
                            </div>
                            <div>
                              <span>{t('portfolio.modal.extractedSuccess', 'Đã trích xuất thành công CV')}</span>
                              <span className="block text-xs font-normal text-emerald-600 truncate max-w-sm">
                                {importedFileName}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setImportedData(null);
                              setImportedFileName('');
                            }}
                            className="text-xs text-gray-600 hover:text-gray-900 bg-white/80 hover:bg-white border border-gray-200 px-2.5 py-1.5 rounded-lg shadow-2xs transition-colors cursor-pointer"
                          >
                            {t('portfolio.modal.changeFile', 'Chọn tệp khác')}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs text-gray-700 pt-1">
                          <div className="p-3 bg-white/70 rounded-xl border border-emerald-100">
                            <span className="text-gray-400 block text-[10px] uppercase font-mono mb-0.5">{t('portfolio.modal.recognizedCandidate', 'Ứng viên nhận diện')}</span>
                            <span className="font-bold text-sm text-gray-900 block truncate">
                              {importedData.personalInfo?.fullName || t('portfolio.modal.defaultCandidate', 'Ứng viên')}
                            </span>
                            <span className="text-[11px] text-gray-500 block truncate mt-0.5">
                              {importedData.personalInfo?.targetPosition || t('portfolio.modal.defaultPosition', 'Vị trí chuyên môn')}
                            </span>
                          </div>
                          <div className="p-3 bg-white/70 rounded-xl border border-emerald-100">
                            <span className="text-gray-400 block text-[10px] uppercase font-mono mb-0.5">{t('portfolio.modal.readyComponents', 'Khối nội dung sẵn sàng')}</span>
                            <span className="font-bold text-sm text-emerald-700 block">
                              {importedData.sections.length} Components
                            </span>
                            <span className="text-[11px] text-gray-500 block truncate mt-0.5">
                              {t('portfolio.modal.readyToSync', 'Sẵn sàng đồng bộ sang Portfolio')}
                            </span>
                          </div>
                        </div>

                        {/* Extracted sections preview pills */}
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[11px] font-semibold text-gray-600 uppercase tracking-wide block">
                            {t('portfolio.modal.componentsIdentified', 'Các thành phần đã được AI nhận diện:')}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {importedData.sections.map((sec, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] bg-white border border-emerald-200/80 text-emerald-800 font-medium shadow-2xs"
                              >
                                <Check size={11} className="text-emerald-600" />
                                {sec.title || sec.type}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="pt-2">
                        <Button
                          onClick={handleNext}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs py-2.5 flex items-center justify-center gap-1.5 shadow-xs"
                        >
                          <span>{t('portfolio.modal.useDataAndContinue', 'Sử dụng dữ liệu này & Tiếp tục chọn giao diện')}</span>
                          <ArrowRight size={13} />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col justify-center min-h-[300px]">
                      <ImportCvDropzone
                        className="w-full h-full"
                        onParsed={(result, fileName) => {
                          setImportedData(result);
                          setImportedFileName(fileName);
                          if (result.personalInfo?.fullName) {
                            setSlug(slugifyClient(result.personalInfo.fullName));
                          }
                        }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Scratch / Custom Components */}
              {creationMode === 'scratch' && (
                <div className="flex-1 min-h-[300px] rounded-2xl border border-gray-200/80 bg-gradient-to-b from-gray-50/80 via-white to-blue-50/30 p-6 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-2xs border border-blue-100">
                    <Layers size={24} />
                  </div>
                  <div className="space-y-1.5 max-w-md mx-auto">
                    <h4 className="font-bold text-gray-900 text-sm">{t('portfolio.modal.scratchHeading', 'Bắt đầu từ Template mẫu & Tự chỉnh từng Components')}</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      {t('portfolio.modal.scratchDesc', 'Bạn không cần có sẵn CV. Hệ thống sẽ khởi tạo Portfolio với các components mẫu (Hero, Giới thiệu, Dự án, Kinh nghiệm, Kỹ năng...). Bạn có thể tự do thêm, xóa, sửa và đổi thứ tự trực tiếp trong Studio!')}
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-2 flex-wrap max-w-lg pt-1">
                    {['Hero Banner', 'Giới thiệu', 'Dự án nổi bật', 'Kinh nghiệm', 'Kỹ năng', 'Liên hệ'].map((item) => (
                      <span
                        key={item}
                        className="px-2.5 py-1 rounded-full text-[11px] bg-white border border-gray-200 text-gray-600 font-medium shadow-2xs"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2">
                    <Button
                      onClick={() => setStep(2)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-5 py-2.5 flex items-center gap-1.5 mx-auto shadow-xs cursor-pointer"
                    >
                      <span>{t('portfolio.modal.continueToTemplate', 'Tiếp tục chọn mẫu giao diện')}</span>
                      <ArrowRight size={13} />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Select Template */}
          {step === 2 && (
            <div className="flex-1 flex flex-col min-h-0 space-y-4 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 shrink-0">
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    {t('portfolio.modal.step2Title', 'Chọn phong cách thiết kế')}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {t('portfolio.modal.step2Desc', 'Bạn có thể tùy chỉnh màu sắc và font chữ chi tiết sau khi tạo.')}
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

              {/* Template Language Selector Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-blue-50/70 border border-blue-200/80 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <Languages size={17} />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-900 block">
                      Ngôn ngữ bản mẫu áp dụng (Template Language)
                    </span>
                    <span className="text-[11px] text-gray-600 block">
                      {selectedTemplateLang === 'en'
                        ? 'Đang chọn: 🇬🇧 Bản Tiếng Anh (English) — Tiêu đề và giao diện mẫu sẽ hiển thị tiếng Anh'
                        : 'Đang chọn: 🇻🇳 Bản Tiếng Việt — Tiêu đề và giao diện mẫu sẽ hiển thị tiếng Việt'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-blue-200 shadow-2xs self-start sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedTemplateLang('vi')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      selectedTemplateLang === 'vi'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <span>🇻🇳</span>
                    <span>Tiếng Việt</span>
                    {selectedTemplateLang === 'vi' && <Check size={12} strokeWidth={3} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTemplateLang('en')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      selectedTemplateLang === 'en'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <span>🇬🇧</span>
                    <span>English</span>
                    {selectedTemplateLang === 'en' && <Check size={12} strokeWidth={3} />}
                  </button>
                </div>
              </div>

              {templatesLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-gray-400 space-y-2 min-h-[300px]">
                  <RefreshCw className="animate-spin w-6 h-6 mx-auto text-blue-600" />
                  <p className="text-xs">{t('portfolio.modal.loadingTemplates', 'Đang tải danh sách mẫu thiết kế...')}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 flex-1 min-h-0 max-h-[340px] overflow-y-auto pr-1">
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
                            title={t('portfolio.modal.previewTemplate', 'Xem trước mẫu')}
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
                          <div className="flex items-center justify-between gap-1">
                            <h4 className="font-bold text-xs text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                              {selectedTemplateLang === 'en' ? tpl.name : (tpl.nameVi || tpl.name)}
                            </h4>
                            {/* Interactive Mini Language Toggle on Card */}
                            <div 
                              className="flex items-center gap-0.5 bg-gray-100 p-0.5 rounded-md border border-gray-200 shrink-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedTemplateLang('vi')}
                                className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold transition-all ${
                                  selectedTemplateLang === 'vi'
                                    ? 'bg-blue-600 text-white shadow-2xs'
                                    : 'text-gray-500 hover:text-gray-900'
                                }`}
                                title="Áp dụng bản Tiếng Việt"
                              >
                                VI
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedTemplateLang('en')}
                                className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold transition-all ${
                                  selectedTemplateLang === 'en'
                                    ? 'bg-blue-600 text-white shadow-2xs'
                                    : 'text-gray-500 hover:text-gray-900'
                                }`}
                                title="Áp dụng bản Tiếng Anh (English)"
                              >
                                EN
                              </button>
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">
                            {selectedTemplateLang === 'en' ? tpl.description : (tpl.descriptionVi || tpl.description)}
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
            <div className="flex-1 flex flex-col min-h-0 justify-between space-y-4 animate-fade-in">
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    {t('portfolio.modal.step3Title', 'Thiết lập đường dẫn & quyền riêng tư')}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {t('portfolio.modal.step3Desc', 'Đặt đường dẫn duy nhất cho trang Portfolio để bạn có thể chia sẻ trực tiếp với nhà tuyển dụng.')}
                  </p>
                </div>

                {/* Slug Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
                    <span>{t('portfolio.modal.slugLabel', 'Đường dẫn cá nhân (URL Slug)')}</span>
                    <button
                      type="button"
                      onClick={handleAutoGenerateSlug}
                      className="text-blue-600 hover:text-blue-700 text-[11px] font-medium flex items-center gap-1 cursor-pointer"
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
                          <RefreshCw size={10} className="animate-spin" /> {t('portfolio.modal.checkingSlug', 'Đang kiểm tra tính khả dụng...')}
                        </span>
                      ) : slugCheckResult?.available ? (
                        <span className="text-emerald-600 flex items-center gap-1 font-medium">
                          <Check size={12} /> {t('portfolio.modal.slugAvailable', 'Đường dẫn khả dụng:')} <strong>/p/{cleanSlug}</strong>
                        </span>
                      ) : (
                        <span className="text-red-500 flex items-center gap-1 font-medium">
                          <AlertCircle size={12} /> {t('portfolio.modal.toastSlugTaken', 'Đường dẫn này đã được sử dụng. Vui lòng chọn đường dẫn khác')}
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
                        ? t('portfolio.modal.publicNoticeOn', 'Bất kỳ ai có đường dẫn URL đều có thể xem trang Portfolio của bạn.')
                        : t('portfolio.modal.publicNoticeOff', 'Chỉ có bạn mới có thể xem trước nội dung khi đăng nhập.')}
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
              </div>

              {/* Summary Card */}
              <div className="p-3.5 rounded-xl border border-blue-100 bg-blue-50/40 space-y-1.5 text-xs">
                <h4 className="font-bold text-blue-900 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-blue-600" /> {t('portfolio.modal.summaryTitle', 'Tóm tắt cấu hình Portfolio')}
                </h4>
                <div className="grid grid-cols-2 gap-2 text-gray-600 pt-0.5">
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase font-mono">{t('portfolio.modal.sourceLabel', 'Nguồn dữ liệu:')}</span>
                    <span className="font-semibold text-gray-800 truncate block">
                      {creationMode === 'existing_cv'
                        ? selectedCv?.title || t('portfolio.modal.tabFromCv', 'Từ CV có sẵn')
                        : creationMode === 'import_file'
                        ? `${t('portfolio.modal.tabUpload', 'Tệp CV')}: ${importedFileName || 'Đã bóc tách'}`
                        : t('portfolio.modal.tabScratch', 'Tự chỉnh từ Components')}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase font-mono">{t('portfolio.modal.themeLabel', 'Giao diện:')}</span>
                    <span className="font-semibold text-gray-800 truncate block">{selectedTemplate?.name || t('portfolio.modal.defaultTheme', 'Mặc định')}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between shrink-0">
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
        onUseTemplate={(tplId, _tpl, lang) => {
          setSelectedTemplateId(tplId);
          if (lang) {
            setSelectedTemplateLang(lang);
          }
          setPreviewTemplate(null);
        }}
      />
    </div>
  );
};
