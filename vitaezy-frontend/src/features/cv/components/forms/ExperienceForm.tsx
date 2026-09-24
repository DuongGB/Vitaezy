import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';
import { useAutoSave } from '../../hooks/useAutoSave';
import { normalizeSectionItems, syncSectionWithGuestStore } from '../../utils/sectionDataHelper';
import { Plus, Trash2, Briefcase } from 'lucide-react';
import { Button } from '../../../../shared/ui/Button';

interface ExperienceFormProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const ExperienceForm: React.FC<ExperienceFormProps> = ({ section, onChange }) => {
  const { t } = useTranslation();
  const [items, setItems] = useState<any[]>(() => normalizeSectionItems(section));

  // Sync state whenever section or its content changes externally
  useEffect(() => {
    const normalized = normalizeSectionItems(section);
    setItems(normalized);
  }, [section.id, section.content]);

  // Auto-save when items change
  useAutoSave(
    { items },
    (savedContent) => {
      onChange(section.id, savedContent);
      syncSectionWithGuestStore('EXPERIENCE', savedContent.items as any[]);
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
      id: `exp-${Date.now()}`,
      company: '',
      role: '',
      duration: '2023 - Hiện tại',
      description: '• Đảm nhận vai trò then chốt và hoàn thành xuất sắc các mục tiêu.\n• Tối ưu hóa quy trình và hiệu năng hệ thống.',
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
          {/* Item Header Bar */}
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Briefcase size={14} className="text-blue-600" />
              <span>
                {item.role || item.company ? `${item.role || t('forms.roleLabel', 'Chức danh')} @ ${item.company || t('forms.companyLabel', 'Công ty')}` : `${t('forms.experiencePrefix', 'Kinh nghiệm')} #${idx + 1}`}
              </span>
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

          {/* Form Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('forms.companyLabel', 'Công ty / Doanh nghiệp')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={item.company || ''}
                onChange={(e) => handleUpdateItem(idx, 'company', e.target.value)}
                placeholder={t('forms.companyPlaceholder', 'VD: VNPAY Financial Technology')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('forms.roleLabel', 'Chức danh / Vị trí đảm nhiệm')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={item.role || item.position || ''}
                onChange={(e) => {
                  handleUpdateItem(idx, 'role', e.target.value);
                  handleUpdateItem(idx, 'position', e.target.value);
                }}
                placeholder={t('forms.rolePlaceholder', 'VD: Lead Backend Engineer')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all bg-white font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t('forms.durationLabel', 'Thời gian làm việc')}
            </label>
            <input
              type="text"
              value={item.duration || ''}
              onChange={(e) => handleUpdateItem(idx, 'duration', e.target.value)}
              placeholder={t('forms.durationPlaceholder', 'VD: 2022 - Hiện tại (hoặc 01/2022 - 12/2023)')}
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t('forms.descLabel', 'Mô tả trách nhiệm chính & Thành tựu')}
            </label>
            <textarea
              rows={3}
              value={item.description || ''}
              onChange={(e) => handleUpdateItem(idx, 'description', e.target.value)}
              placeholder="• Trực tiếp thiết kế kiến trúc hệ thống và xây dựng các API cốt lõi...&#10;• Tối ưu hóa truy vấn cơ sở dữ liệu giúp giảm 40% thời gian phản hồi..."
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all bg-white leading-relaxed resize-y"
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
          <span>{t('canvas.addExperienceItem', 'Thêm kinh nghiệm làm việc')}</span>
        </Button>
      </div>
    </div>
  );
};
