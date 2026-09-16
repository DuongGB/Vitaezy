export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  provider: 'GITHUB' | 'GOOGLE' | 'LOCAL';
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export type SectionType = 'EXPERIENCE' | 'PROJECT' | 'SKILL' | 'EDUCATION' | 'CERTIFICATION' | 'GALLERY' | 'CUSTOM';
export type CvStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface CvSummary {
  id: string;
  title: string;
  targetPosition: string | null;
  status: CvStatus;
  sectionCount: number;
  updatedAt: string;
}

export interface CvDetail {
  id: string;
  title: string;
  targetPosition: string | null;
  status: CvStatus;
  sections: Section[];
  createdAt: string;
  updatedAt: string;
}

export interface Section {
  id: string;
  type: SectionType;
  title: string;
  content: Record<string, unknown>;
  orderIndex: number;
  visible: boolean;
}
