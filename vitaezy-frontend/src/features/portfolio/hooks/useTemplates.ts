import { useQuery } from '@tanstack/react-query';
import { portfolioApi } from '../api/portfolioApi';
import { TemplateCategory } from '@/types';

export const useTemplates = (category?: TemplateCategory) => {
  return useQuery({
    queryKey: ['templates', category],
    queryFn: () => category ? portfolioApi.getTemplatesByCategory(category) : portfolioApi.getTemplates(),
  });
};

export const useTemplate = (id: string) => {
  return useQuery({
    queryKey: ['template', id],
    queryFn: () => portfolioApi.getTemplate(id),
    enabled: !!id,
  });
};
