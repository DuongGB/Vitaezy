import React from 'react';
import { Section } from '@/types';
import { useAutoSave } from '../../hooks/useAutoSave';
import { Button } from '../../../../shared/ui/Button';

interface SkillFormProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const SkillForm: React.FC<SkillFormProps> = ({ section, onChange }) => {
  const [content, setContent] = React.useState(section.content || { skills: [] });
  const [inputValue, setInputValue] = React.useState('');

  useAutoSave(content, (val) => onChange(section.id, val), 1000);

  const skills = (content.skills as string[]) || [];

  const handleAdd = () => {
    if (inputValue.trim() && !skills.includes(inputValue.trim())) {
      setContent(prev => ({ ...prev, skills: [...skills, inputValue.trim()] }));
      setInputValue('');
    }
  };

  const handleRemove = (skillToRemove: string) => {
    setContent(prev => ({ ...prev, skills: skills.filter(s => s !== skillToRemove) }));
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <input 
          className="flex-1 border rounded p-2" 
          value={inputValue} 
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          placeholder="Add a skill..."
        />
        <Button onClick={handleAdd} type="button">Add</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {skills.map(skill => (
          <span key={skill} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full flex items-center">
            {skill}
            <button onClick={() => handleRemove(skill)} className="ml-2 text-blue-500 hover:text-blue-700">×</button>
          </span>
        ))}
      </div>
    </div>
  );
};
