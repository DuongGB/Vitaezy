import { apiClient } from '@/shared/api/apiClient';
import { ApiResponse, Portfolio, PublicPortfolio, Template, ThemeConfig } from '@/types';

export const portfolioApi = {
  getTemplates: async (): Promise<Template[]> => {
    const response = await apiClient.get<ApiResponse<Template[]>>('/api/v1/templates');
    return response.data.data;
  },

  getTemplatesByCategory: async (category: string): Promise<Template[]> => {
    const response = await apiClient.get<ApiResponse<Template[]>>(`/api/v1/templates/category/${category}`);
    return response.data.data;
  },

  getTemplate: async (id: string): Promise<Template> => {
    const response = await apiClient.get<ApiResponse<Template>>(`/api/v1/templates/${id}`);
    return response.data.data;
  },

  getPortfolios: async (): Promise<Portfolio[]> => {
    const response = await apiClient.get<ApiResponse<Portfolio[]>>('/api/v1/portfolios');
    return response.data.data;
  },

  createPortfolio: async (data: { cvId: string; templateId?: string; slug?: string; themeConfig?: ThemeConfig }): Promise<Portfolio> => {
    const response = await apiClient.post<ApiResponse<Portfolio>>('/api/v1/portfolios', data);
    return response.data.data;
  },

  updatePortfolio: async (id: string, data: { templateId?: string; slug?: string; themeConfig?: ThemeConfig; isPublic?: boolean }): Promise<Portfolio> => {
    const response = await apiClient.put<ApiResponse<Portfolio>>(`/api/v1/portfolios/${id}`, data);
    return response.data.data;
  },

  deletePortfolio: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/v1/portfolios/${id}`);
  },

  getPublicPortfolio: async (slug: string): Promise<PublicPortfolio> => {
    const response = await apiClient.get<ApiResponse<PublicPortfolio>>(`/api/v1/p/${slug}`);
    return response.data.data;
  }
};
