import React from 'react';
import { Section } from '@/types';
import { useAutoSave } from '../../hooks/useAutoSave';

interface ExperienceFormProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const ExperienceForm: React.FC<ExperienceFormProps> = ({ section, onChange }) => {
  const [content, setContent] = React.useState(section.content || {});

  const handleSave = (newContent: any) => {
    onChange(section.id, newContent);
  };

  useAutoSave(content, handleSave, 1000);

  const updateField = (field: string, value: any) => {
    setContent(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Company</label>
          <input className="w-full border rounded p-2" value={(content.company as string) || ''} onChange={e => updateField('company', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Position</label>
          <input className="w-full border rounded p-2" value={(content.position as string) || ''} onChange={e => updateField('position', e.target.value)} />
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
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea className="w-full border rounded p-2 h-24" value={(content.description as string) || ''} onChange={e => updateField('description', e.target.value)} />
      </div>
    </div>
  );
};
