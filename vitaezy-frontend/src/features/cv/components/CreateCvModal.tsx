import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { 
  FileText, 
  Sparkles, 
  X, 
  Briefcase, 
  CheckCircle2, 
  RefreshCw,
  Layers,
  ArrowRight
} from 'lucide-react';

interface CreateCvModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; targetPosition: string }) => void;
  isSubmitting: boolean;
}

const POPULAR_ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Fullstack Engineer',
  'UI/UX Designer',
  'Product Manager',
  'Data Analyst',
];

export const CreateCvModal: React.FC<CreateCvModalProps> = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isSubmitting 
}) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [targetPosition, setTargetPosition] = useState('');
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Reset & focus when modal opens
  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setTargetPosition('');
      const timer = setTimeout(() => {
        titleInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Handle ESC key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && !isSubmitting) {
      onSubmit({ 
        title: title.trim(), 
        targetPosition: targetPosition.trim() 
      });
    }
  };

  const handleSelectRole = (role: string) => {
    setTitle(`${role} CV`);
    setTargetPosition(role);
  };

  const isFormValid = title.trim().length > 0;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-cv-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-gray-100 overflow-hidden flex flex-col transition-all">
        
        {/* Header Section */}
        <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex items-start justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide uppercase bg-blue-50 text-blue-700 border border-blue-100 mb-1.5">
              <Sparkles size={12} className="text-blue-600" />
              <span>{t('cvList.createModal.badge', 'CV Builder')}</span>
            </div>
            <h2 id="create-cv-title" className="text-xl font-bold text-gray-900">
              {t('cvList.createModal.title', 'Tạo Hồ sơ CV Mới')}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {t('cvList.createModal.subtitle', 'Khởi tạo hồ sơ chuẩn ATS với định dạng văn bản A4 chuyên nghiệp.')}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg p-1.5 transition-colors disabled:opacity-50"
            aria-label={t('common.close', 'Đóng')}
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 flex-grow">
          {/* CV Title Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label 
                htmlFor="cv-title-input" 
                className="block text-xs font-bold text-gray-800 tracking-wide uppercase font-sans"
              >
                {t('cvList.createModal.titleLabel', 'Tiêu đề Hồ sơ CV')}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <span className="text-[11px] text-gray-400">
                {title.length}/80
              </span>
            </div>
            
            <div className="relative">
              <input
                id="cv-title-input"
                ref={titleInputRef}
                type="text"
                required
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('cvList.createModal.titlePlaceholder', 'Ví dụ: Senior Frontend Engineer CV')}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all placeholder:text-gray-400 text-gray-900 bg-white"
                disabled={isSubmitting}
              />
            </div>

            {/* Quick Role Suggestions */}
            <div className="pt-1.5">
              <span className="text-[11px] font-medium text-gray-500 block mb-1.5">
                {t('cvList.createModal.suggestionsLabel', 'Gợi ý chức danh phổ biến:')}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_ROLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleSelectRole(role)}
                    disabled={isSubmitting}
                    className="text-[11px] px-2.5 py-1 rounded-full border border-gray-200 bg-gray-50/70 text-gray-600 hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700 transition-all cursor-pointer font-medium active:scale-95"
                  >
                    + {role}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Target Position Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label 
                htmlFor="target-position-input" 
                className="block text-xs font-bold text-gray-800 tracking-wide uppercase font-sans"
              >
                {t('cvList.createModal.targetPositionLabel', 'Vị trí ứng tuyển mục tiêu')}
                <span className="text-[11px] font-normal lowercase text-gray-400 ml-1">{t('common.optional', '(tùy chọn)')}</span>
              </label>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <Briefcase size={15} />
              </div>
              <input
                id="target-position-input"
                type="text"
                maxLength={80}
                value={targetPosition}
                onChange={(e) => setTargetPosition(e.target.value)}
                placeholder={t('cvList.createModal.targetPositionPlaceholder', 'Ví dụ: Senior Frontend Engineer')}
                className="w-full pl-9 pr-3.5 py-2.5 text-sm rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all placeholder:text-gray-400 text-gray-900 bg-white"
                disabled={isSubmitting}
              />
            </div>

            <p className="text-[11px] text-gray-500 flex items-start gap-1 pt-0.5">
              <CheckCircle2 size={13} className="text-blue-500 shrink-0 mt-0.5" />
              <span>{t('cvList.createModal.targetPositionHint', 'Hệ thống AI sẽ đối chiếu vị trí này để gợi ý kỹ năng và tối ưu hóa từ khóa ATS.')}</span>
            </p>
          </div>

          {/* Live Document Preview Card */}
          <div className="p-3.5 rounded-xl border border-blue-100/80 bg-blue-50/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <FileText size={20} />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-gray-900 truncate">
                  {title.trim() || t('cvList.createModal.previewDraft', 'Hồ sơ CV mới')}
                </h4>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span className="inline-flex items-center text-[10px] font-medium text-blue-700 bg-white border border-blue-200 px-2 py-0.5 rounded-md">
                    {targetPosition.trim() || t('cvList.noTargetPosition', 'Chưa định vị trí')}
                  </span>
                  <span className="text-[11px] text-gray-400">
                    {t('cvList.createModal.previewType', 'Khổ giấy A4 tiêu chuẩn')}
                  </span>
                </div>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-1 text-[11px] font-medium text-blue-600 shrink-0">
              <Layers size={13} />
              <span>Studio A4</span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
            <span className="hidden sm:inline-block text-[11px] text-gray-400">
              {t('cvList.createModal.enterToSubmit', 'Nhấn')} <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-gray-100 border border-gray-200 rounded text-gray-600">Enter ↵</kbd> {t('cvList.createModal.enterToSubmitSuffix', 'để tạo nhanh')}
            </span>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
                className="text-xs px-4 py-2"
              >
                {t('cvList.createModal.btnCancel', 'Hủy')}
              </Button>

              <Button
                type="submit"
                variant="primary"
                disabled={!isFormValid || isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-5 py-2 font-semibold shadow-xs flex items-center gap-1.5"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw size={13} className="animate-spin" />
                    <span>{t('cvList.createModal.btnSubmitting', 'Đang khởi tạo...')}</span>
                  </>
                ) : (
                  <>
                    <span>{t('cvList.createModal.btnSubmit', 'Tạo CV ngay')}</span>
                    <ArrowRight size={13} />
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
