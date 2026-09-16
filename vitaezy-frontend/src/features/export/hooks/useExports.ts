import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { exportApi } from '../api/exportApi';
import { ExportFormat } from '@/types';

export const useExports = () => {
  const queryClient = useQueryClient();

  const exportsQuery = useQuery({
    queryKey: ['exports'],
    queryFn: () => exportApi.getExports(),
  });

  const createExportMutation = useMutation({
    mutationFn: ({ cvId, format }: { cvId: string; format: ExportFormat }) =>
      exportApi.createExport(cvId, format),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exports'] });
    },
  });

  return {
    exports: exportsQuery.data || [],
    isLoading: exportsQuery.isLoading,
    error: exportsQuery.error,
    createExport: createExportMutation.mutateAsync,
    isCreating: createExportMutation.isPending,
  };
};

export const useExportStatus = (exportId: string | null) => {
  return useQuery({
    queryKey: ['export', exportId],
    queryFn: () => exportApi.getExport(exportId!),
    enabled: !!exportId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return (status === 'COMPLETED' || status === 'FAILED') ? false : 2000;
    },
  });
};
