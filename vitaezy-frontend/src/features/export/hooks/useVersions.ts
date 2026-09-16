import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { exportApi } from '../api/exportApi';

export const useVersions = (cvId: string) => {
  const queryClient = useQueryClient();

  const versionsQuery = useQuery({
    queryKey: ['cv-versions', cvId],
    queryFn: () => exportApi.getVersions(cvId),
    enabled: !!cvId,
  });

  const createVersionMutation = useMutation({
    mutationFn: (label?: string) => exportApi.createVersion(cvId, label),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cv-versions', cvId] });
    },
  });

  const restoreVersionMutation = useMutation({
    mutationFn: (versionNumber: number) => exportApi.restoreVersion(cvId, versionNumber),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cv', cvId] });
    },
  });

  return {
    versions: versionsQuery.data || [],
    isLoading: versionsQuery.isLoading,
    error: versionsQuery.error,
    createVersion: createVersionMutation.mutateAsync,
    isCreating: createVersionMutation.isPending,
    restoreVersion: restoreVersionMutation.mutateAsync,
    isRestoring: restoreVersionMutation.isPending,
  };
};
