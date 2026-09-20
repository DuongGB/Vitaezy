import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { portfolioApi } from '../api/portfolioApi';
import { ThemeConfig } from '@/types';

export const usePortfolios = () => {
  return useQuery({
    queryKey: ['portfolios'],
    queryFn: () => portfolioApi.getPortfolios(),
  });
};

export const usePortfolioDetail = (id: string) => {
  return useQuery({
    queryKey: ['portfolio-detail', id],
    queryFn: () => portfolioApi.getPortfolioDetail(id),
    enabled: !!id,
  });
};

export const useCreatePortfolio = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: { cvId: string; templateId?: string; slug?: string; themeConfig?: ThemeConfig }) => portfolioApi.createPortfolio(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
    },
  });
};

export const useUpdatePortfolio = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { templateId?: string; slug?: string; themeConfig?: ThemeConfig; isPublic?: boolean } }) => 
      portfolioApi.updatePortfolio(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
      // Invalidate specific public portfolio if needed
    },
  });
};

export const useDeletePortfolio = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => portfolioApi.deletePortfolio(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
    },
  });
};

export const usePublicPortfolio = (slug: string) => {
  return useQuery({
    queryKey: ['public-portfolio', slug],
    queryFn: () => portfolioApi.getPublicPortfolio(slug),
    enabled: !!slug,
    retry: false, // Don't retry on 404
  });
};
