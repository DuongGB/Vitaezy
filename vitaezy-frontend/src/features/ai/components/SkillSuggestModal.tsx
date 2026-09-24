import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSuggestSkills } from '../hooks/useAi';
import { SkillSuggestions } from '@/types';
import { notify } from '@/shared/lib/notify';

interface SkillSuggestModalProps {
  existingSkills: string[];
  onAddSkill: (skill: string) => void;
  onClose: () => void;
}

export const SkillSuggestModal: React.FC<SkillSuggestModalProps> = ({ existingSkills, onAddSkill, onClose }) => {
  const { t } = useTranslation();
  const [role, setRole] = useState('');
  const [result, setResult] = useState<SkillSuggestions | null>(null);
  const suggestMutation = useSuggestSkills();

  const handleSuggest = () => {
    if (!role.trim()) {
      notify.warning('Vui lòng nhập vị trí hoặc chức danh mục tiêu!');
      return;
    }

    suggestMutation.mutate(
      { currentRole: role, existingSkills },
      {
        onSuccess: (data) => {
          setResult(data);
          notify.success('Đã tạo danh sách gợi ý kỹ năng với AI thành công!');
        },
        onError: (error) => {
          notify.apiError(error, 'Không thể gợi ý kỹ năng lúc này. Vui lòng thử lại!');
        },
      }
    );
  };

  const handleAddSkillItem = (skill: string) => {
    onAddSkill(skill);
    notify.success(`Đã thêm kỹ năng "${skill}" vào CV!`);
  };

  const renderSkillList = (skills: string[], title: string, colorClass: string) => (
    <div className="flex-1 bg-gray-50 rounded-lg p-4">
      <h4 className={`font-semibold mb-3 text-sm uppercase tracking-wider ${colorClass}`}>{title}</h4>
      <div className="flex flex-col gap-2">
        {skills.length > 0 ? skills.map(skill => (
          <button
            key={skill}
            onClick={() => handleAddSkillItem(skill)}
            className="text-left px-3 py-2 bg-white rounded border border-gray-200 hover:border-blue-400 hover:text-blue-600 transition-colors text-sm"
          >
            + {skill}
          </button>
        )) : (
          <span className="text-xs text-gray-500 italic">{t('ai.noSuggestions', 'No suggestions')}</span>
        )}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">{t('ai.skillsSuggestTitle', 'AI Skill Suggestions')}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800">&times;</button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {!result ? (
            <div className="max-w-md mx-auto space-y-4 py-8">
              <p className="text-sm text-gray-600 text-center">{t('ai.roleInputHelp', 'Enter your target role to get AI-powered skill suggestions tailored for you.')}</p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('cvList.createModal.targetPositionLabel', 'Target Role or Current Title')}</label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder={t('ai.roleInputPlaceholder', 'e.g. Frontend Developer, Product Manager')}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                onClick={handleSuggest}
                disabled={suggestMutation.isPending || !role.trim()}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {suggestMutation.isPending ? t('ai.suggestingSkills', 'Generating...') : t('ai.btnSuggestSkills', 'Get Suggestions')}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-blue-50 p-4 rounded-lg">
                <div>
                  <h3 className="font-semibold text-blue-900">{t('ai.suggestionsFor', 'Suggestions for:')} {role}</h3>
                  <p className="text-sm text-blue-700 mt-1">{t('ai.clickToAddSkill', 'Click any skill to add it to your CV')}</p>
                </div>
                <button
                  onClick={() => setResult(null)}
                  className="text-sm text-blue-600 hover:underline"
                >
                  {t('ai.changeRole', 'Change Role')}
                </button>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                {renderSkillList(result.technicalSkills, t('ai.technicalSkills', 'Technical Skills'), 'text-blue-700')}
                {renderSkillList(result.softSkills, t('ai.softSkills', 'Soft Skills'), 'text-purple-700')}
                {renderSkillList(result.trendingSkills, t('ai.toolsAndFrameworks', 'Trending Skills'), 'text-orange-700')}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
