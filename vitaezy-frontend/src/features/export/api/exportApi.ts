import { apiClient } from '@/shared/api/apiClient';
import { ApiResponse, CvVersion, CvVersionDetail, Export, ExportFormat } from '@/types';

export const exportApi = {
  // Versioning
  getVersions: async (cvId: string): Promise<CvVersion[]> => {
    const res = await apiClient.get<ApiResponse<CvVersion[]>>(`/api/v1/cvs/${cvId}/versions`);
    return res.data.data;
  },
  
  createVersion: async (cvId: string, label?: string): Promise<CvVersion> => {
    const res = await apiClient.post<ApiResponse<CvVersion>>(`/api/v1/cvs/${cvId}/versions`, { cvId, label });
    return res.data.data;
  },
  
  getVersionDetail: async (cvId: string, versionNumber: number): Promise<CvVersionDetail> => {
    const res = await apiClient.get<ApiResponse<CvVersionDetail>>(`/api/v1/cvs/${cvId}/versions/${versionNumber}`);
    return res.data.data;
  },
  
  restoreVersion: async (cvId: string, versionNumber: number): Promise<void> => {
    await apiClient.post(`/api/v1/cvs/${cvId}/versions/${versionNumber}/restore`);
  },

  // Exporting
  getExports: async (): Promise<Export[]> => {
    const res = await apiClient.get<ApiResponse<Export[]>>('/api/v1/exports');
    return res.data.data;
  },
  
  createExport: async (cvId: string, format: ExportFormat): Promise<Export> => {
    const res = await apiClient.post<ApiResponse<Export>>('/api/v1/exports', { cvId, format });
    return res.data.data;
  },
  
  getExport: async (id: string): Promise<Export> => {
    const res = await apiClient.get<ApiResponse<Export>>(`/api/v1/exports/${id}`);
    return res.data.data;
  },
};
