export type Role = 'USER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  provider: 'GITHUB' | 'GOOGLE' | 'LOCAL';
  role: Role;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  provider: 'GITHUB' | 'GOOGLE' | 'LOCAL';
  role: Role;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  disabledUsers: number;
  adminCount: number;
  userCount: number;
}

export interface AdminAuditLog {
  id: string;
  adminId: string;
  adminEmail: string;
  targetUserId: string;
  action: string;
  details: string;
  ipAddress: string | null;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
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
  personalInfo?: Record<string, any>;
  updatedAt: string;
}

export interface CvDetail {
  id: string;
  title: string;
  targetPosition: string | null;
  status: CvStatus;
  personalInfo?: Record<string, any>;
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

export type TemplateCategory = 'TECH' | 'CREATIVE' | 'BUSINESS' | 'ACADEMIC';

export interface Template {
  id: string;
  name: string;
  nameVi?: string;
  category: TemplateCategory;
  description: string;
  descriptionVi?: string;
  thumbnailUrl: string | null;
  layoutConfig: Record<string, unknown>;
  isDefault: boolean;
}

export interface Portfolio {
  id: string;
  cvId?: string | null;
  cvTitle?: string | null;
  templateId: string;
  templateName: string;
  slug: string;
  themeConfig: ThemeConfig;
  isPublic: boolean;
  viewCount: number;
  createdAt: string;
}

export interface PortfolioDetail extends Portfolio {
  userName?: string;
  userAvatar?: string | null;
  cv?: CvDetail | null;
  template: Template;
  updatedAt?: string;
}

export interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  headingFontFamily: string;
  fontSize: string;
  sectionOrder?: string[];
  sectionVisibility?: Record<string, boolean>;
  sectionVariants?: Record<string, 'default' | 'timeline' | 'bento' | 'cards' | 'compact'>;
  customProperties?: Record<string, unknown>;
  customSections?: Section[];
  customName?: string;
  customPosition?: string;
  customBio?: string;
  customEmail?: string;
  customAvatarUrl?: string | null;
  sourceType?: 'SCRATCH' | 'CV_IMPORTED' | 'CV_LINKED';
  templateLang?: 'vi' | 'en';
  customTexts?: Record<string, string>;
}

export interface PublicPortfolio {
  slug: string;
  userName: string;
  userAvatar: string | null;
  cv?: CvDetail | null;
  template: Template;
  themeConfig: ThemeConfig;
}

export type ExportFormat = 'PDF' | 'JSON' | 'HTML';
export type ExportStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface CvVersion {
  id: string;
  cvId: string;
  versionNumber: number;
  label: string | null;
  createdAt: string;
}

export interface CvVersionDetail extends CvVersion {
  snapshot: Record<string, unknown>;
}

export interface Export {
  id: string;
  cvId: string;
  format: ExportFormat;
  status: ExportStatus;
  fileUrl: string | null;
  fileSizeBytes: number | null;
  createdAt: string;
  completedAt: string | null;
}

export type RewriteTone = 'PROFESSIONAL' | 'CONCISE' | 'IMPACTFUL' | 'FRIENDLY' | 'TECHNICAL';

export interface RewriteResult {
  rewrittenText: string;
  tone: string;
  wordCount: number;
}

export interface JdMatchResult {
  overallScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
  summary: string;
}

export interface SkillSuggestions {
  technicalSkills: string[];
  softSkills: string[];
  trendingSkills: string[];
}
