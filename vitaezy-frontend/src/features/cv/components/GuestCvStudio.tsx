import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../auth/hooks/useAuth';
import { useGuestCvStore } from '../hooks/useGuestCvStore';
import { WordToolbar } from './WordToolbar';
import { WordRuler } from './WordRuler';
import { WordDocumentCanvas } from './WordDocumentCanvas';
import { MultiSourceImportModal } from './MultiSourceImportModal';
import { GuestAiAssistant } from '../../ai/components/GuestAiAssistant';
import { AuthPromptModal } from './AuthPromptModal';
import { createCv, addSection } from '../api/cvApi';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';

export const GuestCvStudio: React.FC = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const {
    title,
    targetPosition,
    sections,
  } = useGuestCvStore();

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSavingToBackend, setIsSavingToBackend] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const handleSaveCv = async () => {
    // STRICT AUTHENTICATION GUARD
    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }

    // Authenticated user -> Save to backend database
    setIsSavingToBackend(true);
    try {
      const cvRes = await createCv({
        title: title || 'Hồ sơ CV Mới',
        targetPosition: targetPosition || 'Chuyên viên',
      });

      const newCvId = cvRes.data.id;

      // Sync all guest sections into the created CV
      for (const sec of sections) {
        await addSection(newCvId, {
          type: sec.type,
          title: sec.title,
          content: sec.content,
        });
      }

      setSaveToast(t('editor.saveSuccessToast', 'Đã lưu CV vào tài khoản thành công!'));
      setTimeout(() => {
        navigate(`/cvs/${newCvId}/edit`);
      }, 1000);
    } catch (err: any) {
      setSaveToast(t('editor.saveErrorToast', 'Lỗi khi lưu vào máy chủ: ') + (err.message || 'Thử lại sau'));
    } finally {
      setIsSavingToBackend(false);
    }
  };

  return (
    <section id="cv-studio" className="py-6 px-2 sm:px-6 lg:px-8 max-w-6xl mx-auto print:p-0 print:m-0 print:max-w-none">
      {saveToast && (
        <div className="mb-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2 font-medium no-print">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* 1. Word Ribbon & Formatting Toolbar */}
      <WordToolbar
        onOpenImport={() => setIsImportModalOpen(true)}
        onOpenAi={() => setIsAiModalOpen(true)}
        onSaveCv={handleSaveCv}
        isSaving={isSavingToBackend}
      />

      {/* 2. Word Document Ruler */}
      <WordRuler />

      {/* 3. Word A4 Document Canvas with Inline Editing */}
      <WordDocumentCanvas />

      {/* Modals */}
      <MultiSourceImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />

      <GuestAiAssistant
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
      />

      <AuthPromptModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        cvTitle={title}
      />
    </section>
  );
};
