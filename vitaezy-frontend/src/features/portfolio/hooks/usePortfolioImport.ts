import { useState } from 'react';
import { apiClient } from '@/shared/api/apiClient';
import { Section, SectionType } from '@/types';
import { notify } from '@/shared/lib/notify';

export interface ParsedPersonalInfo {
  fullName?: string;
  email?: string;
  phone?: string;
  summary?: string;
  targetPosition?: string;
  avatarUrl?: string;
}

export interface ParseResult {
  sections: Section[];
  personalInfo: ParsedPersonalInfo;
}

export const usePortfolioImport = () => {
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const parseCvFile = async (file: File): Promise<ParseResult | null> => {
    setIsParsing(true);
    setParseError(null);

    const formData = new FormData();
    formData.append('file', file);

    const toastId = notify.loading('AI đang phân tích và bóc tách CV của bạn...');
    try {
      const response = await apiClient.post<any>('/v1/cv-parser/parse-file', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const sectionDrafts = response.data?.data || [];
      const sections: Section[] = [];
      let personalInfo: ParsedPersonalInfo = {};

      sectionDrafts.forEach((draft: any, index: number) => {
        if (draft.type === 'CUSTOM' && (draft.title === 'Personal Information' || draft.title === 'Thông tin cá nhân')) {
          personalInfo = (draft.content || {}) as ParsedPersonalInfo;
        } else {
          sections.push({
            id: `sec-imported-${Date.now()}-${index}`,
            type: (draft.type || 'CUSTOM') as SectionType,
            title: draft.title || 'Mục nội dung',
            content: (draft.content || {}) as Record<string, unknown>,
            orderIndex: draft.suggestedOrder ?? index,
            visible: true,
          });
        }
      });

      notify.success('Bóc tách nội dung CV thành công bằng AI!', { id: toastId });
      return { sections, personalInfo };
    } catch (err: any) {
      if (err?.response?.status === 429) {
        const retryAfter = err?.response?.headers?.['retry-after'] || '60';
        const rateLimitMsg = `Bạn đã gửi quá nhiều yêu cầu tải file. Vui lòng chờ khoảng ${retryAfter} giây trước khi thử lại!`;
        setParseError(rateLimitMsg);
        notify.error(rateLimitMsg, { id: toastId });
        return null;
      }
      const msg = err?.response?.data?.message || err?.response?.data?.detail || err?.message || 'Không thể đọc tệp CV. Vui lòng thử lại với file PDF hoặc Word DOCX.';
      setParseError(msg);
      notify.error(msg, { id: toastId });
      return null;
    } finally {
      setIsParsing(false);
    }
  };

  return { parseCvFile, isParsing, parseError };
};
