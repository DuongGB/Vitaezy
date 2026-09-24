import { apiClient } from '@/shared/api/apiClient';
import { CvSummary, CvDetail, Section, ApiResponse } from '@/types';

export const getCvList = async () => {
  const response = await apiClient.get<ApiResponse<CvSummary[]>>('/v1/cvs');
  return response.data;
};

export const getCvDetail = async (cvId: string) => {
  const response = await apiClient.get<ApiResponse<CvDetail>>(`/v1/cvs/${cvId}`);
  return response.data;
};

export const createCv = async (data: { title: string; targetPosition?: string; personalInfo?: Record<string, any> }) => {
  const response = await apiClient.post<ApiResponse<CvDetail>>('/v1/cvs', data);
  return response.data;
};

export const updateCv = async (cvId: string, data: { title?: string; targetPosition?: string; status?: string; personalInfo?: Record<string, any> }) => {
  const response = await apiClient.put<ApiResponse<CvDetail>>(`/v1/cvs/${cvId}`, data);
  return response.data;
};

export const deleteCv = async (cvId: string) => {
  const response = await apiClient.delete<ApiResponse<void>>(`/v1/cvs/${cvId}`);
  return response.data;
};

export const cloneCv = async (cvId: string, title: string) => {
  const response = await apiClient.post<ApiResponse<CvDetail>>(`/v1/cvs/${cvId}/clone`, { title });
  return response.data;
};

export const addSection = async (cvId: string, data: { type: string; title?: string; content?: Record<string, unknown> }) => {
  const response = await apiClient.post<ApiResponse<Section>>(`/v1/cvs/${cvId}/sections`, data);
  return response.data;
};

export const updateSection = async (cvId: string, sectionId: string, data: { title?: string; content?: Record<string, unknown>; visible?: boolean }) => {
  const response = await apiClient.put<ApiResponse<Section>>(`/v1/cvs/${cvId}/sections/${sectionId}`, data);
  return response.data;
};

export const deleteSection = async (cvId: string, sectionId: string) => {
  const response = await apiClient.delete<ApiResponse<void>>(`/v1/cvs/${cvId}/sections/${sectionId}`);
  return response.data;
};

export const reorderSections = async (cvId: string, items: { sectionId: string; orderIndex: number }[]) => {
  const response = await apiClient.patch<ApiResponse<Section[]>>(`/v1/cvs/${cvId}/sections/reorder`, { items });
  return response.data;
};
