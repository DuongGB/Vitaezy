import React from 'react';
import { Section } from '@/types';
import { useAutoSave } from '../../hooks/useAutoSave';

interface GenericFormProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const CertificationForm: React.FC<GenericFormProps> = ({ section, onChange }) => {
  const [content, setContent] = React.useState(section.content || {});
  useAutoSave(content, (val) => onChange(section.id, val), 1000);

  const updateField = (field: string, value: any) => setContent(prev => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-4 grid grid-cols-2 gap-4">
      <div className="col-span-2">
        <label className="block text-sm font-medium mb-1">Certification Name</label>
        <input className="w-full border rounded p-2" value={(content.name as string) || ''} onChange={e => updateField('name', e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Issuer</label>
        <input className="w-full border rounded p-2" value={(content.issuer as string) || ''} onChange={e => updateField('issuer', e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Date</label>
        <input className="w-full border rounded p-2" type="date" value={(content.date as string) || ''} onChange={e => updateField('date', e.target.value)} />
      </div>
      <div className="col-span-2">
        <label className="block text-sm font-medium mb-1">URL</label>
        <input className="w-full border rounded p-2" value={(content.url as string) || ''} onChange={e => updateField('url', e.target.value)} />
      </div>
    </div>
  );
};
