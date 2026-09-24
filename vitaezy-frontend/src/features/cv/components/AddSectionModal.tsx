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
    { type: 'EXPERIENCE', label: t('cv.sections.experience', 'Kinh nghiệm làm việc'), desc: t('addSectionModal.descExperience', 'Thêm lịch sử công việc và các thành tựu nổi bật') },
    { type: 'EDUCATION', label: t('cv.sections.education', 'Học vấn & Bằng cấp'), desc: t('addSectionModal.descEducation', 'Thêm bằng cấp, học vấn và các giải thưởng học thuật') },
    { type: 'SKILL', label: t('cv.sections.skills', 'Kỹ năng chuyên môn'), desc: t('addSectionModal.descSkills', 'Liệt kê các kỹ năng kỹ thuật, công nghệ và kỹ năng mềm') },
    { type: 'PROJECT', label: t('cv.sections.projects', 'Dự án tiêu biểu'), desc: t('addSectionModal.descProjects', 'Giới thiệu các dự án cá nhân hoặc dự án thực tế tiêu biểu') },
    { type: 'CERTIFICATION', label: t('cv.sections.certifications', 'Chứng chỉ & Giải thưởng'), desc: t('addSectionModal.descCertifications', 'Thêm các chứng chỉ quốc tế và chứng nhận nghiệp vụ') },
    { type: 'CUSTOM', label: t('cv.sections.custom', 'Mục tùy chỉnh'), desc: t('addSectionModal.descCustom', 'Tự do tạo khối nội dung văn bản theo nhu cầu riêng') }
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
