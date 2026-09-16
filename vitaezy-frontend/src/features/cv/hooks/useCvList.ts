import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCvList, createCv, deleteCv, cloneCv } from '../api/cvApi';

export const useCvList = () => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['cvs'],
    queryFn: getCvList,
  });

  const createMutation = useMutation({
    mutationFn: createCv,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cvs'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCv,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cvs'] });
    },
  });

  const cloneMutation = useMutation({
    mutationFn: ({ cvId, title }: { cvId: string; title: string }) => cloneCv(cvId, title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cvs'] });
    },
  });

  return {
    cvs: query.data?.data || [],
    isLoading: query.isLoading,
    isError: query.isError,
    createCv: createMutation.mutate,
    isCreating: createMutation.isPending,
    deleteCv: deleteMutation.mutate,
    isDeleting: deleteMutation.isPending,
    cloneCv: cloneMutation.mutate,
    isCloning: cloneMutation.isPending,
  };
};
