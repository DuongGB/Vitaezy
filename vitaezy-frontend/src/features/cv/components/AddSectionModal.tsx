import React from 'react';
import { useTranslation } from 'react-i18next';
import { SectionType } from '@/types';
import { Button } from '@/shared/ui/Button';

interface AddSectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (type: SectionType) => void;
}

export const AddSectionModal: React.FC<AddSectionModalProps> = ({ isOpen, onClose, onSelect }) => {
  const { t } = useTranslation();

  if (!isOpen) return null;

  const sectionTypes: { type: SectionType; label: string; desc: string }[] = [
    { type: 'EXPERIENCE', label: t('cv.sections.experience', 'Kinh nghiệm làm việc'), desc: 'Add your work history and achievements' },
    { type: 'EDUCATION', label: t('cv.sections.education', 'Học vấn & Bằng cấp'), desc: 'Add your academic background' },
    { type: 'SKILL', label: t('cv.sections.skills', 'Kỹ năng chuyên môn'), desc: 'List your technical and soft skills' },
    { type: 'PROJECT', label: t('cv.sections.projects', 'Dự án tiêu biểu'), desc: 'Showcase your personal or professional projects' },
    { type: 'CERTIFICATION', label: t('cv.sections.certifications', 'Chứng chỉ & Giải thưởng'), desc: 'Add your professional certificates' },
    { type: 'CUSTOM', label: t('cv.sections.custom', 'Mục tùy chỉnh'), desc: 'Create a custom text section' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{t('editor.insertBlock', 'Thêm khối thành phần mới')}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700" title={t('common.close', 'Đóng')}>&times;</button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-96 overflow-y-auto p-1">
          {sectionTypes.map(({ type, label, desc }) => (
            <div 
              key={type}
              onClick={() => {
                onSelect(type);
                onClose();
              }}
              className="border rounded-lg p-4 cursor-pointer hover:border-[#111111] hover:bg-[#F7F6F3] transition-colors"
            >
              <h3 className="font-semibold text-gray-800 mb-1">{label}</h3>
              <p className="text-xs text-gray-500">{desc}</p>
            </div>
          ))}
        </div>
        
        <div className="mt-6 flex justify-end">
          <Button variant="outline" onClick={onClose}>{t('common.cancel', 'Hủy bỏ')}</Button>
        </div>
      </div>
    </div>
  );
};
