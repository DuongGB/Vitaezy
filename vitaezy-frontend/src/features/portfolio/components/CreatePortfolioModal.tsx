import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Template, CvSummary } from '@/types';
import { useTemplates } from '../hooks/useTemplates';
import { useCreatePortfolio } from '../hooks/usePortfolio';
import { useCvList } from '@/features/cv/hooks/useCvList';
import { TemplateThumbnail } from './TemplateThumbnail';
import { TemplatePreviewModal } from './TemplatePreviewModal';
import { Eye } from 'lucide-react';

interface CreatePortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCvId?: string;
  defaultTemplateId?: string;
}

export const CreatePortfolioModal: React.FC<CreatePortfolioModalProps> = ({ 
  isOpen, 
  onClose,
  defaultCvId = '',
  defaultTemplateId = ''
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState(defaultCvId ? 2 : 1);
  const [selectedCvId, setSelectedCvId] = useState(defaultCvId);
  const [selectedTemplateId, setSelectedTemplateId] = useState(defaultTemplateId);
  const [slug, setSlug] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  const { cvs, isLoading: cvsLoading } = useCvList();
  const { data: templates = [], isLoading: templatesLoading } = useTemplates();
  const createPortfolio = useCreatePortfolio();

  if (!isOpen) return null;

  const handleNext = () => {
    if (step === 1 && !selectedCvId) return;
    if (step === 2 && !selectedTemplateId) return;
    setStep(prev => prev + 1);
  };

  const handleCreate = async () => {
    try {
      const newPortfolio = await createPortfolio.mutateAsync({
        cvId: selectedCvId,
        templateId: selectedTemplateId,
        slug: slug || undefined,
      });
      onClose();
      if (newPortfolio?.id) {
        navigate(`/portfolios/${newPortfolio.id}/edit`);
      }
    } catch (error) {
      console.error('Failed to create portfolio', error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-xl font-bold">{t('portfolio.modal.title', 'Tạo Portfolio Mới')}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">&times;</button>
        </div>

        <div className="p-6 overflow-y-auto flex-grow">
          {/* Step 1: Select CV */}
          {step === 1 && (
            <div>
              <h3 className="text-lg font-medium mb-4">{t('portfolio.modal.step1', 'Bước 1: Chọn một bản CV')}</h3>
              {cvsLoading ? (
                <p className="text-gray-500 py-4">{t('portfolio.modal.loadingCvs', 'Đang tải danh sách CV của bạn...')}</p>
              ) : cvs.length === 0 ? (
                <p className="text-gray-500">{t('portfolio.modal.noCvs', 'Không tìm thấy bản CV nào. Vui lòng tạo CV trước.')}</p>
              ) : (
                <div className="space-y-2">
                  {cvs.map((cv: CvSummary) => (
                    <label key={cv.id} className="flex items-center p-4 border rounded cursor-pointer hover:bg-gray-50">
                      <input 
                        type="radio" 
                        name="cvId" 
                        value={cv.id} 
                        checked={selectedCvId === cv.id}
                        onChange={() => setSelectedCvId(cv.id)}
                        className="mr-3"
                      />
                      <div>
                        <div className="font-medium">{cv.title}</div>
                        <div className="text-sm text-gray-500">{t('canvas.targetPositionPlaceholder', 'Vị trí')}: {cv.targetPosition || 'N/A'}</div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Select Template */}
          {step === 2 && (
            <div>
              <h3 className="text-lg font-medium mb-4">{t('portfolio.modal.step2', 'Bước 2: Chọn mẫu giao diện')}</h3>
              {templatesLoading ? (
                <p className="text-gray-500 py-4">{t('portfolio.modal.loadingTemplates', 'Đang tải danh sách mẫu...')}</p>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {templates.map((template: Template) => (
                    <div 
                      key={template.id} 
                      onClick={() => setSelectedTemplateId(template.id)}
                      className={`border rounded-xl p-3 cursor-pointer transition-all flex flex-col justify-between ${
                        selectedTemplateId === template.id 
                          ? 'border-blue-600 bg-blue-50/50 shadow-xs ring-2 ring-blue-600/20' 
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
                      }`}
                    >
                      <div className="h-28 rounded-lg mb-2 overflow-hidden border border-gray-100 relative group">
                        <TemplateThumbnail template={template} />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewTemplate(template);
                            }}
                            className="px-2.5 py-1 rounded-full bg-white text-xs font-medium text-gray-900 shadow-sm flex items-center gap-1 hover:bg-gray-100"
                          >
                            <Eye size={12} />
                            <span>Xem trước</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-xs text-gray-900">{template.name}</div>
                          <div className="text-[10px] font-mono text-gray-500 uppercase">{template.category}</div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewTemplate(template);
                          }}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 p-1 hover:bg-blue-50 rounded"
                          title="Xem trước mẫu này"
                        >
                          <Eye size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Customize Slug */}
          {step === 3 && (
            <div>
              <h3 className="text-lg font-medium mb-4">{t('portfolio.modal.step3', 'Bước 3: Tùy chỉnh đường dẫn (Tùy chọn)')}</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('portfolio.modal.slugLabel', 'Định danh URL (Slug)')}</label>
                <div className="flex rounded-md shadow-sm">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
                    vitaezy.com/p/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="my-portfolio"
                    className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-md border border-gray-300 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <p className="mt-2 text-sm text-gray-500">{t('portfolio.modal.slugHint', 'Để trống để hệ thống tự động tạo mã định danh duy nhất.')}</p>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-between">
          {step > 1 ? (
            <Button variant="outline" onClick={() => setStep(prev => prev - 1)}>{t('portfolio.modal.btnBack', 'Quay lại')}</Button>
          ) : (
            <div></div> // Placeholder to keep Next button on the right
          )}
          
          {step < 3 ? (
            <Button 
              onClick={handleNext} 
              disabled={(step === 1 && !selectedCvId) || (step === 2 && !selectedTemplateId)}
            >
              {t('portfolio.modal.btnNext', 'Tiếp tục')}
            </Button>
          ) : (
            <Button 
              onClick={handleCreate}
              isLoading={createPortfolio.isPending}
            >
              {t('portfolio.modal.btnSubmit', 'Tạo Portfolio')}
            </Button>
          )}
        </div>
      </div>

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
