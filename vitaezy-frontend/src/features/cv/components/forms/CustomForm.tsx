import React from 'react';
import { Section } from '@/types';
import { useAutoSave } from '../../hooks/useAutoSave';

interface GenericFormProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const CustomForm: React.FC<GenericFormProps> = ({ section, onChange }) => {
  const [content, setContent] = React.useState(section.content || {});
  useAutoSave(content, (val) => onChange(section.id, val), 1000);

  const updateField = (field: string, value: any) => setContent(prev => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Content</label>
        <textarea 
          className="w-full border rounded p-2 h-32" 
          value={(content.text as string) || ''} 
          onChange={e => updateField('text', e.target.value)} 
          placeholder="Enter custom content here..."
        />
      </div>
    </div>
  );
};
