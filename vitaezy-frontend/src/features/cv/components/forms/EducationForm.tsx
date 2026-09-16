import React from 'react';
import { Section } from '@/types';
import { useAutoSave } from '../../hooks/useAutoSave';

interface EducationFormProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const EducationForm: React.FC<EducationFormProps> = ({ section, onChange }) => {
  const [content, setContent] = React.useState(section.content || {});

  useAutoSave(content, (val) => onChange(section.id, val), 1000);

  const updateField = (field: string, value: any) => {
    setContent(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Institution</label>
          <input className="w-full border rounded p-2" value={(content.institution as string) || ''} onChange={e => updateField('institution', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Degree</label>
          <input className="w-full border rounded p-2" value={(content.degree as string) || ''} onChange={e => updateField('degree', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Field of Study</label>
          <input className="w-full border rounded p-2" value={(content.field as string) || ''} onChange={e => updateField('field', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">GPA</label>
          <input className="w-full border rounded p-2" value={(content.gpa as string) || ''} onChange={e => updateField('gpa', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Start Date</label>
          <input className="w-full border rounded p-2" type="date" value={(content.startDate as string) || ''} onChange={e => updateField('startDate', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">End Date</label>
          <input className="w-full border rounded p-2" type="date" value={(content.endDate as string) || ''} onChange={e => updateField('endDate', e.target.value)} />
        </div>
      </div>
    </div>
  );
};
