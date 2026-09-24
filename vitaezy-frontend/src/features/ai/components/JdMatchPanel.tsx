import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMatchJd } from '../hooks/useAi';
import { JdMatchResult } from '@/types';
import { notify } from '@/shared/lib/notify';

interface JdMatchPanelProps {
  cvId: string;
  onClose: () => void;
}

export const JdMatchPanel: React.FC<JdMatchPanelProps> = ({ cvId, onClose }) => {
  const { t } = useTranslation();
  const [jdText, setJdText] = useState('');
  const [result, setResult] = useState<JdMatchResult | null>(null);
  const matchMutation = useMatchJd();

  const handleAnalyze = () => {
    if (!jdText.trim()) {
      notify.warning('Vui lòng dán nội dung mô tả công việc (JD) cần so khớp!');
      return;
    }

    matchMutation.mutate(
      { cvId, jobDescription: jdText },
      {
        onSuccess: (data) => {
          setResult(data);
          notify.success('Đã phân tích độ khớp CV với JD thành công!');
        },
        onError: (error) => {
          notify.apiError(error, 'Không thể phân tích độ khớp CV với JD. Vui lòng thử lại!');
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">{t('ai.tabJdMatch', 'Job Description Match')}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800">&times;</button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {!result ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">{t('ai.pasteJdDesc', 'Paste the job description below to see how well your CV matches.')}</p>
              <textarea
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder={t('ai.jdPlaceholder', 'Paste Job Description here...')}
                className="w-full h-48 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              ></textarea>
              <button
                onClick={handleAnalyze}
                disabled={matchMutation.isPending || !jdText.trim()}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {matchMutation.isPending ? t('ai.analyzing', 'Analyzing...') : t('ai.analyzeMatch', 'Analyze Match')}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center space-x-6">
                <div className="relative w-24 h-24 flex items-center justify-center rounded-full bg-gray-50 border-4 border-blue-100">
                  <span className="text-3xl font-bold text-blue-600">{result.overallScore}%</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{t('ai.matchResults', 'Match Analysis')}</h3>
                  <p className="text-sm text-gray-600 mt-1">{result.summary}</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-green-700 mb-2">{t('ai.matchingKeywords', 'Matched Skills')}</h4>
                <div className="flex flex-wrap gap-2">
                  {result.matchedSkills.map(skill => (
                    <span key={skill} className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full border border-green-200">
                      {skill}
                    </span>
                  ))}
                  {result.matchedSkills.length === 0 && <span className="text-sm text-gray-500">{t('ai.noSuggestions', 'None found')}</span>}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-red-700 mb-2">{t('ai.missingKeywords', 'Missing Skills')}</h4>
                <div className="flex flex-wrap gap-2">
                  {result.missingSkills.map(skill => (
                    <span key={skill} className="px-2 py-1 bg-red-50 text-red-700 text-xs rounded-full border border-red-200">
                      {skill}
                    </span>
                  ))}
                  {result.missingSkills.length === 0 && <span className="text-sm text-gray-500">{t('ai.noSuggestions', 'None found')}</span>}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-blue-800 mb-2">{t('ai.recommendations', 'Suggestions for Improvement')}</h4>
                <ul className="list-decimal pl-5 space-y-1 text-sm text-gray-700">
                  {result.suggestions.map((suggestion, i) => (
                    <li key={i}>{suggestion}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setResult(null)}
                  className="px-4 py-2 text-blue-600 font-medium hover:bg-blue-50 rounded-lg"
                >
                  {t('ai.checkAnotherJob', 'Check Another Job')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
