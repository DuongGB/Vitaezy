import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';
import { useAutoSave } from '../../hooks/useAutoSave';
import { normalizeSectionItems, syncSectionWithGuestStore } from '../../utils/sectionDataHelper';
import { Plus, Trash2, FolderGit2 } from 'lucide-react';
import { Button } from '../../../../shared/ui/Button';

interface ProjectFormProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const ProjectForm: React.FC<ProjectFormProps> = ({ section, onChange }) => {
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
      syncSectionWithGuestStore('PROJECT', savedContent.items as any[]);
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
      id: `proj-${Date.now()}`,
      title: '',
      role: 'Kỹ sư chính / Developer',
      link: 'https://github.com',
      description: 'Phát triển kiến trúc hệ thống, tích hợp các module tự động hóa và nâng cao trải nghiệm người dùng.',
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
              <FolderGit2 size={14} className="text-blue-600" />
              <span>{item.title || item.name || `${t('forms.projectPrefix', 'Dự án')} #${idx + 1}`}</span>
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
                {t('forms.projectNameLabel', 'Tên dự án')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={item.title || item.name || ''}
                onChange={(e) => {
                  handleUpdateItem(idx, 'title', e.target.value);
                  handleUpdateItem(idx, 'name', e.target.value);
                }}
                placeholder={t('forms.projectNamePlaceholder', 'VD: SmartPay Payment Gateway')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('forms.projectRoleLabel', 'Vai trò chính')}
              </label>
              <input
                type="text"
                value={item.role || ''}
                onChange={(e) => handleUpdateItem(idx, 'role', e.target.value)}
                placeholder={t('forms.projectRolePlaceholder', 'VD: Software Architect & Tech Lead')}
                className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t('forms.projectLinkLabel', 'Đường dẫn dự án / GitHub Repo')}
            </label>
            <input
              type="text"
              value={item.link || item.url || ''}
              onChange={(e) => {
                handleUpdateItem(idx, 'link', e.target.value);
                handleUpdateItem(idx, 'url', e.target.value);
              }}
              placeholder={t('forms.projectLinkPlaceholder', 'https://github.com/vnpay/smart-gateway')}
              className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white text-blue-700"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t('forms.descLabel', 'Mô tả bài toán, giải pháp kỹ thuật & công nghệ áp dụng')}
            </label>
            <textarea
              rows={3}
              value={item.description || ''}
              onChange={(e) => handleUpdateItem(idx, 'description', e.target.value)}
              placeholder="Xây dựng cổng thanh toán hỗ trợ 5 triệu giao dịch/ngày sử dụng Java Spring Boot, Apache Kafka và PostgreSQL..."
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
          <span>{t('canvas.addProjectItem', 'Thêm dự án')}</span>
        </Button>
      </div>
    </div>
  );
};
