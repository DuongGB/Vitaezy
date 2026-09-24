import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRewriteText } from '../hooks/useAi';
import { notify } from '@/shared/lib/notify';

interface RewritePopoverProps {
  initialText: string;
  onAccept: (rewritten: string) => void;
  onClose: () => void;
}

export const RewritePopover: React.FC<RewritePopoverProps> = ({ initialText, onAccept, onClose }) => {
  const { t } = useTranslation();
  const [tone, setTone] = useState<string>('PROFESSIONAL');
  const [result, setResult] = useState<string | null>(null);
  const rewriteMutation = useRewriteText();

  const handleRewrite = () => {
    if (!initialText?.trim()) {
      notify.warning('Vui lòng chọn hoặc nhập đoạn văn bản cần viết lại!');
      return;
    }

    rewriteMutation.mutate(
      { text: initialText, tone },
      {
        onSuccess: (data) => {
          setResult(data.rewrittenText);
          notify.success('Đã tạo gợi ý viết lại với AI thành công!');
        },
        onError: (error) => {
          notify.apiError(error, 'Không thể viết lại nội dung với AI. Vui lòng thử lại!');
        },
      }
    );
  };

  const tones = [
    { id: 'PROFESSIONAL', label: t('ai.toneProfessional', 'Professional') },
    { id: 'CONCISE', label: t('ai.toneConcise', 'Concise') },
    { id: 'IMPACTFUL', label: t('ai.toneImpactful', 'Impactful') },
    { id: 'FRIENDLY', label: t('ai.toneFriendly', 'Friendly') },
    { id: 'TECHNICAL', label: t('ai.toneTechnical', 'Technical') },
  ];

  return (
    <div className="absolute z-50 bg-white border border-gray-200 shadow-lg rounded-lg p-4 w-96 mt-2">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold text-gray-800">{t('ai.aiRewriteTitle', 'AI Rewrite')}</h3>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700 font-bold">&times;</button>
      </div>
      
      {!result ? (
        <>
          <div className="flex flex-wrap gap-2 mb-4">
            {tones.map(item => (
              <button
                key={item.id}
                onClick={() => setTone(item.id)}
                className={`px-2 py-1 text-xs rounded-full border ${tone === item.id ? 'bg-blue-100 border-blue-500 text-blue-700' : 'bg-gray-50 border-gray-300 text-gray-600'}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleRewrite}
            disabled={rewriteMutation.isPending}
            className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 text-sm font-medium"
          >
            {rewriteMutation.isPending ? t('ai.btnRewriting', 'Rewriting...') : t('ai.btnRewrite', 'Rewrite Text')}
          </button>
        </>
      ) : (
        <>
          <div className="bg-gray-50 p-3 rounded text-sm text-gray-700 mb-4 max-h-48 overflow-y-auto border border-gray-100">
            {result}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                onAccept(result);
                notify.success('Đã áp dụng nội dung mới vào văn bản!');
              }}
              className="flex-1 bg-blue-600 text-white py-1.5 rounded-md text-sm hover:bg-blue-700 font-medium"
            >
              {t('ai.btnApply', 'Replace')}
            </button>
            <button
              onClick={() => setResult(null)}
              className="flex-1 bg-gray-100 text-gray-700 py-1.5 rounded-md text-sm hover:bg-gray-200 font-medium"
            >
              {t('ai.tryAgain', 'Try Again')}
            </button>
          </div>
        </>
      )}
    </div>
  );
};
