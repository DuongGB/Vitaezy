import React from 'react';
import { Section } from '@/types';
import { useAutoSave } from '../../hooks/useAutoSave';

interface GenericFormProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const ProjectForm: React.FC<GenericFormProps> = ({ section, onChange }) => {
  const [content, setContent] = React.useState(section.content || {});
  useAutoSave(content, (val) => onChange(section.id, val), 1000);

  const updateField = (field: string, value: any) => setContent(prev => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Project Name</label>
          <input className="w-full border rounded p-2" value={(content.name as string) || ''} onChange={e => updateField('name', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">URL</label>
          <input className="w-full border rounded p-2" value={(content.url as string) || ''} onChange={e => updateField('url', e.target.value)} />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea className="w-full border rounded p-2 h-24" value={(content.description as string) || ''} onChange={e => updateField('description', e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Technologies (comma separated)</label>
        <input className="w-full border rounded p-2" value={(content.technologies as string) || ''} onChange={e => updateField('technologies', e.target.value)} />
      </div>
    </div>
  );
};
