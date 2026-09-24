import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';
import { useAutoSave } from '../../hooks/useAutoSave';
import { normalizeSectionItems, syncSectionWithGuestStore } from '../../utils/sectionDataHelper';
import { Plus, Trash2, Award } from 'lucide-react';
import { Button } from '../../../../shared/ui/Button';

interface CertificationFormProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const CertificationForm: React.FC<CertificationFormProps> = ({ section, onChange }) => {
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
      syncSectionWithGuestStore('CERTIFICATION', savedContent.items as any[]);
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
      id: `cert-${Date.now()}`,
      name: '',
      year: '2024',
      issuer: '',
      url: '',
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
              <Award size={14} className="text-blue-600" />
              <span>{item.name || `${t('forms.certDefault', 'Chứng chỉ')} #${idx + 1}`}</span>
            </div>
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemoveItem(idx)}
                className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors text-xs flex items-center gap-1"
                title={t('forms.removeCert', 'Xóa')}
              >
                <Trash2 size={13} />
                <span>{t('forms.removeCert', 'Xóa')}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('forms.certName', 'Tên chứng chỉ / Giải thưởng đạt được')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={item.name || ''}
                onChange={(e) => handleUpdateItem(idx, 'name', e.target.value)}
                placeholder={t('forms.certNamePlaceholder', 'VD: AWS Certified Solutions Architect – Associate')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white font-medium"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('forms.certYear', 'Năm / Ngày đạt được')}
              </label>
              <input
                type="text"
                value={item.year || ''}
                onChange={(e) => handleUpdateItem(idx, 'year', e.target.value)}
                placeholder={t('forms.certYearPlaceholder', 'VD: 2023')}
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
          <span>{t('forms.addCert', 'Thêm chứng chỉ / Giải thưởng')}</span>
        </Button>
      </div>
    </div>
  );
};
