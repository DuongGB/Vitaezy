import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { portfolioApi, CreatePortfolioPayload, UpdatePortfolioPayload } from '../api/portfolioApi';
import { useAuthStore } from '@/features/auth/stores/authStore';

export const usePortfolios = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({
    queryKey: ['portfolios'],
    queryFn: () => portfolioApi.getPortfolios(),
    enabled: isAuthenticated,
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
    mutationFn: (data: CreatePortfolioPayload) => portfolioApi.createPortfolio(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
    },
  });
};

export const useUpdatePortfolio = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePortfolioPayload }) => 
      portfolioApi.updatePortfolio(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio-detail', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['public-portfolio'] });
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

export const useCheckSlug = (slug: string) => {
  const clean = slug?.trim();
  return useQuery({
    queryKey: ['check-slug', clean],
    queryFn: () => portfolioApi.checkSlugAvailability(clean),
    enabled: !!clean && clean.length >= 3,
    staleTime: 3000,
    retry: false,
  });
};
