import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Section } from '@/types';
import { useAutoSave } from '../../hooks/useAutoSave';
import { normalizeSectionItems, syncSectionWithGuestStore } from '../../utils/sectionDataHelper';
import { Plus, Trash2, Wrench } from 'lucide-react';
import { Button } from '../../../../shared/ui/Button';

interface SkillFormProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const SkillForm: React.FC<SkillFormProps> = ({ section, onChange }) => {
  const { t } = useTranslation();
  const [items, setItems] = useState<any[]>(() => normalizeSectionItems(section));
  const [newTagInput, setNewTagInput] = useState('');

  useEffect(() => {
    const normalized = normalizeSectionItems(section);
    setItems(normalized);
  }, [section.id, section.content]);

  useAutoSave(
    { items },
    (savedContent) => {
      onChange(section.id, savedContent);
      syncSectionWithGuestStore('SKILL', savedContent.items as any[]);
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

  const handleAddGroup = () => {
    const newItem = {
      id: `sk-${Date.now()}`,
      name: t('forms.skillGroupDefault', 'Nhóm kỹ năng mới'),
      category: t('forms.skillGroupDefault', 'Nhóm kỹ năng mới'),
      description: t('forms.skillGroupDetailsDefault', 'Chi tiết các kỹ năng, công nghệ áp dụng...'),
      level: 'Advanced',
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveGroup = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Quick tag adder: append to the first skill group or create one
  const handleQuickAddTag = () => {
    if (!newTagInput.trim()) return;
    const tag = newTagInput.trim();
    setItems((prev) => {
      if (prev.length === 0) {
        return [{
          id: `sk-${Date.now()}`,
          name: t('forms.defaultSkillGroup', 'Kỹ năng chuyên môn'),
          category: t('forms.defaultSkillGroup', 'Kỹ năng chuyên môn'),
          description: tag,
          level: 'Advanced',
        }];
      }
      const next = [...prev];
      const first = { ...next[0] };
      first.description = first.description ? `${first.description}, ${tag}` : tag;
      next[0] = first;
      return next;
    });
    setNewTagInput('');
  };

  return (
    <div className="space-y-4">
      {/* Quick Add Tag Bar */}
      <div className="flex gap-2">
        <input 
          className="flex-1 border border-slate-300 rounded-lg p-2 text-xs sm:text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" 
          value={newTagInput} 
          onChange={(e) => setNewTagInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleQuickAddTag()}
          placeholder={t('forms.quickAddSkillPlaceholder', 'Nhập tên kỹ năng nhanh (VD: Docker, React, Spring Boot) rồi nhấn Enter...')}
        />
        <Button 
          onClick={handleQuickAddTag} 
          type="button" 
          size="sm"
          className="flex items-center gap-1 text-xs"
        >
          <Plus size={14} />
          <span>{t('forms.quickAdd', 'Thêm nhanh')}</span>
        </Button>
      </div>

      {/* Skill Groups List */}
      <div className="space-y-3">
        {items.map((item, idx) => {
          const categoryName = item.category || item.name || '';
          const skillsList = (item.description || '').split(/[,•\n]+/).map((s: string) => s.trim()).filter(Boolean);

          return (
            <div 
              key={item.id || idx}
              className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 space-y-3 transition-all hover:border-blue-200"
            >
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <Wrench size={14} className="text-blue-600" />
                  <span>{categoryName || `${t('forms.skillGroupDefault', 'Nhóm kỹ năng')} #${idx + 1}`}</span>
                </div>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveGroup(idx)}
                    className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors text-xs flex items-center gap-1"
                    title={t('forms.removeGroup', 'Xóa nhóm')}
                  >
                    <Trash2 size={13} />
                    <span>{t('forms.removeGroup', 'Xóa nhóm')}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('forms.skillGroupName', 'Tên nhóm kỹ năng')} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={categoryName}
                    onChange={(e) => {
                      handleUpdateItem(idx, 'category', e.target.value);
                      handleUpdateItem(idx, 'name', e.target.value);
                    }}
                    placeholder={t('forms.skillGroupNamePlaceholder', 'VD: Backend, Frontend, Cloud & DevOps...')}
                    className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white font-semibold text-slate-800"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('forms.skillList', 'Danh sách các kỹ năng, công nghệ (phân cách bởi dấu phẩy)')} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={item.description || ''}
                    onChange={(e) => handleUpdateItem(idx, 'description', e.target.value)}
                    placeholder={t('forms.skillListPlaceholder', 'VD: Java 21, Spring Boot 3, PostgreSQL, Redis, Kafka, Docker...')}
                    className="w-full text-xs sm:text-sm border border-slate-300 rounded-lg p-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                  />
                </div>
              </div>

              {/* Tag Pills Preview */}
              {skillsList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {skillsList.map((skill: string, sIdx: number) => (
                    <span 
                      key={`${skill}-${sIdx}`}
                      className="bg-blue-50 text-blue-800 border border-blue-200/80 px-2.5 py-0.5 rounded-md text-[11px] font-medium inline-flex items-center"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-center pt-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddGroup}
          className="flex items-center gap-1.5 text-xs text-blue-600 border-blue-200 hover:bg-blue-50"
        >
          <Plus size={14} />
          <span>{t('forms.addSkillGroup', 'Thêm nhóm kỹ năng')}</span>
        </Button>
      </div>
    </div>
  );
};
