import React from 'react';
import { SectionType } from '@/types';
import { Button } from '@/shared/ui/Button';

interface AddSectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (type: SectionType) => void;
}

const SECTION_TYPES: { type: SectionType; label: string; desc: string }[] = [
  { type: 'EXPERIENCE', label: 'Work Experience', desc: 'Add your work history and achievements' },
  { type: 'EDUCATION', label: 'Education', desc: 'Add your academic background' },
  { type: 'SKILL', label: 'Skills', desc: 'List your technical and soft skills' },
  { type: 'PROJECT', label: 'Projects', desc: 'Showcase your personal or professional projects' },
  { type: 'CERTIFICATION', label: 'Certifications', desc: 'Add your professional certificates' },
  { type: 'CUSTOM', label: 'Custom Section', desc: 'Create a custom text section' }
];

export const AddSectionModal: React.FC<AddSectionModalProps> = ({ isOpen, onClose, onSelect }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Add New Section</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">&times;</button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-96 overflow-y-auto p-1">
          {SECTION_TYPES.map(({ type, label, desc }) => (
            <div 
              key={type}
              onClick={() => {
                onSelect(type);
                onClose();
              }}
              className="border rounded-lg p-4 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
            >
              <h3 className="font-semibold text-gray-800 mb-1">{label}</h3>
              <p className="text-xs text-gray-500">{desc}</p>
            </div>
          ))}
        </div>
        
        <div className="mt-6 flex justify-end">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  );
};
