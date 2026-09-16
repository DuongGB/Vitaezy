import React from 'react';
import { Section } from '@/types';
import { ExperienceForm } from './ExperienceForm';
import { EducationForm } from './EducationForm';
import { SkillForm } from './SkillForm';
import { ProjectForm } from './ProjectForm';
import { CertificationForm } from './CertificationForm';
import { CustomForm } from './CustomForm';

interface SectionFormRendererProps {
  section: Section;
  onChange: (sectionId: string, content: Record<string, unknown>) => void;
}

export const SectionFormRenderer: React.FC<SectionFormRendererProps> = ({ section, onChange }) => {
  switch (section.type) {
    case 'EXPERIENCE':
      return <ExperienceForm section={section} onChange={onChange} />;
    case 'EDUCATION':
      return <EducationForm section={section} onChange={onChange} />;
    case 'SKILL':
      return <SkillForm section={section} onChange={onChange} />;
    case 'PROJECT':
      return <ProjectForm section={section} onChange={onChange} />;
    case 'CERTIFICATION':
      return <CertificationForm section={section} onChange={onChange} />;
    case 'GALLERY':
    case 'CUSTOM':
    default:
      return <CustomForm section={section} onChange={onChange} />;
  }
};
