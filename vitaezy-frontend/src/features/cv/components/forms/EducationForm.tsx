import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';
import { useAutoSave } from '../../hooks/useAutoSave';
import { normalizeSectionItems, syncSectionWithGuestStore } from '../../utils/sectionDataHelper';
import { Plus, Trash2, GraduationCap } from 'lucide-react';
import { Button } from '../../../../shared/ui/Button';

interface EducationFormProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const EducationForm: React.FC<EducationFormProps> = ({ section, onChange }) => {
  const { t } = useTranslation();
  const [items, setItems] = useState<any[]>(() => normalizeSectionItems(section));

  useEffect(() => {
    const normalized = normalizeSectionItems(section);
    setItems(normalized);
  }, [section.id, section.content]);

  useAutoSave(
    { items },
    (savedContent) => {
      onChange(section.id, savedContent);
      syncSectionWithGuestStore('EDUCATION', savedContent.items as any[]);
    },
    800
  );

  const handleUpdateItem = (index: number, field: string, value: string) => {
    setItems((prev) => {
      const next = [...prev];
      if (next[index]) {
        next[index] = { ...next[index], [field]: value };
      }
      return next;
    });
  };

  const handleAddItem = () => {
    const newItem = {
      id: `edu-${Date.now()}`,
      institution: '',
      degree: '',
      year: '2020 - 2024',
      score: 'GPA 3.6 / Giỏi',
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      {items.map((item, idx) => (
        <div 
          key={item.id || idx} 
          className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 space-y-3 transition-all hover:border-blue-200"
        >
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <GraduationCap size={14} className="text-blue-600" />
              <span>{item.degree || item.institution ? `${item.degree || t('forms.degreeLabel', 'Bằng cấp')} - ${item.institution || t('forms.institutionLabel', 'Trường')}` : `${t('forms.educationPrefix', 'Học vấn')} #${idx + 1}`}</span>
            </div>
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemoveItem(idx)}
                className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors text-xs flex items-center gap-1"
                title={t('forms.deleteItemButton', 'Xóa mục này')}
              >
                <Trash2 size={13} />
                <span>{t('common.delete', 'Xóa')}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('forms.schoolLabel', 'Tên trường / Học viện')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={item.institution || ''}
                onChange={(e) => handleUpdateItem(idx, 'institution', e.target.value)}
                placeholder={t('forms.schoolPlaceholder', 'VD: Đại học Bách Khoa TP.HCM')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('forms.degreeLabel', 'Bằng cấp / Ngành học')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={item.degree || item.field || ''}
                onChange={(e) => handleUpdateItem(idx, 'degree', e.target.value)}
                placeholder={t('forms.degreePlaceholder', 'VD: Kỹ sư Khoa học Máy tính')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('forms.durationLabel', 'Niên khóa / Thời gian học')}
              </label>
              <input
                type="text"
                value={item.year || ''}
                onChange={(e) => handleUpdateItem(idx, 'year', e.target.value)}
                placeholder="VD: 2020 - 2024"
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('forms.gradeLabel', 'Điểm trung bình / Xếp loại')}
              </label>
              <input
                type="text"
                value={item.score || item.gpa || ''}
                onChange={(e) => handleUpdateItem(idx, 'score', e.target.value)}
                placeholder={t('forms.gradePlaceholder', 'VD: GPA 3.65 / Giỏi')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
              />
            </div>
          </div>
        </div>
      ))}

      <div className="flex justify-center pt-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddItem}
          className="flex items-center gap-1.5 text-xs text-blue-600 border-blue-200 hover:bg-blue-50"
        >
          <Plus size={14} />
          <span>{t('canvas.addEducationItem', 'Thêm học vấn')}</span>
        </Button>
      </div>
    </div>
  );
};
