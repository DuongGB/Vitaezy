import { apiClient } from '@/shared/api/apiClient';
import { Portfolio, PortfolioDetail, PublicPortfolio, Template, ThemeConfig } from '@/types';

export const portfolioApi = {
  getTemplates: async (): Promise<Template[]> => {
    const response = await apiClient.get<Template[]>('/v1/templates');
    return response.data;
  },

  getTemplatesByCategory: async (category: string): Promise<Template[]> => {
    const response = await apiClient.get<Template[]>(`/v1/templates/category/${category}`);
    return response.data;
  },

  getTemplate: async (id: string): Promise<Template> => {
    const response = await apiClient.get<Template>(`/v1/templates/${id}`);
    return response.data;
  },

  getPortfolios: async (): Promise<Portfolio[]> => {
    const response = await apiClient.get<Portfolio[]>('/v1/portfolios');
    return response.data;
  },

  getPortfolio: async (id: string): Promise<Portfolio> => {
    const response = await apiClient.get<Portfolio>(`/v1/portfolios/${id}`);
    return response.data;
  },

  getPortfolioDetail: async (id: string): Promise<PortfolioDetail> => {
    const response = await apiClient.get<PortfolioDetail>(`/v1/portfolios/${id}/detail`);
    return response.data;
  },

  createPortfolio: async (data: { cvId: string; templateId?: string; slug?: string; themeConfig?: ThemeConfig }): Promise<Portfolio> => {
    const response = await apiClient.post<Portfolio>('/v1/portfolios', data);
    return response.data;
  },

  updatePortfolio: async (id: string, data: { templateId?: string; slug?: string; themeConfig?: ThemeConfig; isPublic?: boolean }): Promise<Portfolio> => {
    const response = await apiClient.put<Portfolio>(`/v1/portfolios/${id}`, data);
    return response.data;
  },

  deletePortfolio: async (id: string): Promise<void> => {
    await apiClient.delete(`/v1/portfolios/${id}`);
  },

  getPublicPortfolio: async (slug: string): Promise<PublicPortfolio> => {
    const response = await apiClient.get<PublicPortfolio>(`/v1/p/${slug}`);
    return response.data;
  }
};
