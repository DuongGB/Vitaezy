import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';
import { useAutoSave } from '../../hooks/useAutoSave';
import { normalizeSectionItems, syncSectionWithGuestStore } from '../../utils/sectionDataHelper';
import { Plus, Trash2, BookOpen } from 'lucide-react';
import { Button } from '../../../../shared/ui/Button';

interface CustomFormProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const CustomForm: React.FC<CustomFormProps> = ({ section, onChange }) => {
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
      syncSectionWithGuestStore('CUSTOM', savedContent.items as any[]);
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
      id: `custom-${Date.now()}`,
      name: '',
      title: '',
      year: '2024',
      description: '',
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
              <BookOpen size={14} className="text-blue-600" />
              <span>{item.title || item.name || `${t('forms.customDefault', 'Mục tùy chỉnh')} #${idx + 1}`}</span>
            </div>
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemoveItem(idx)}
                className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors text-xs flex items-center gap-1"
                title={t('forms.removeCustom', 'Xóa')}
              >
                <Trash2 size={13} />
                <span>{t('forms.removeCustom', 'Xóa')}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('forms.customTitle', 'Tiêu đề mục tùy chỉnh')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={item.title || item.name || ''}
                onChange={(e) => {
                  handleUpdateItem(idx, 'title', e.target.value);
                  handleUpdateItem(idx, 'name', e.target.value);
                }}
                placeholder={t('forms.customTitlePlaceholder', 'VD: Hoạt động ngoại khóa / Sở thích / Dự án nghiên cứu...')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white font-medium"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('forms.customYear', 'Thời gian / Năm')}
              </label>
              <input
                type="text"
                value={item.year || ''}
                onChange={(e) => handleUpdateItem(idx, 'year', e.target.value)}
                placeholder={t('forms.customYearPlaceholder', 'VD: 2024')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t('forms.customDescription', 'Nội dung mô tả chi tiết')}
            </label>
            <textarea
              rows={3}
              value={item.description || item.text || ''}
              onChange={(e) => {
                handleUpdateItem(idx, 'description', e.target.value);
                handleUpdateItem(idx, 'text', e.target.value);
              }}
              placeholder={t('forms.customDescriptionPlaceholder', 'Chi tiết nội dung của mục tùy chỉnh...')}
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white leading-relaxed resize-y"
            />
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
          <span>{t('forms.addCustom', 'Thêm mục tùy chỉnh')}</span>
        </Button>
      </div>
    </div>
  );
};
