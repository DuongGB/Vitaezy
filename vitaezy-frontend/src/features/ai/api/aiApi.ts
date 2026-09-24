import { apiClient } from '@/shared/api/apiClient';
import { ApiResponse, RewriteResult, JdMatchResult, SkillSuggestions } from '@/types';

export const aiApi = {
  rewriteText: async (text: string, tone: string, context?: string) => {
    const response = await apiClient.post<ApiResponse<RewriteResult>>('/v1/ai/rewrite', { text, tone, context });
    return response.data.data;
  },
  suggestBulletPoints: async (jobDescription: string, experienceText: string) => {
    const response = await apiClient.post<ApiResponse<string[]>>('/v1/ai/bullet-points', { jobDescription, experienceText });
    return response.data.data;
  },
  matchJd: async (cvId: string, jobDescription: string) => {
    const response = await apiClient.post<ApiResponse<JdMatchResult>>('/v1/ai/jd-match', { cvId, jobDescription });
    return response.data.data;
  },
  matchRawJd: async (cvContent: string, jobDescription: string) => {
    const response = await apiClient.post<ApiResponse<JdMatchResult>>('/v1/ai/jd-match-raw', { cvContent, jobDescription });
    return response.data.data;
  },
  suggestSkills: async (currentRole: string, existingSkills: string[]) => {
    const response = await apiClient.post<ApiResponse<SkillSuggestions>>('/v1/ai/suggest-skills', { currentRole, existingSkills });
    return response.data.data;
  }
};
