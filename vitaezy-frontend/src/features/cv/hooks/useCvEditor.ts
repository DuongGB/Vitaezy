import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCvDetail, updateCv, addSection, updateSection, deleteSection, reorderSections } from '../api/cvApi';

export const useCvEditor = (cvId: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['cv', cvId],
    queryFn: () => getCvDetail(cvId),
    enabled: !!cvId,
  });

  const updateCvMutation = useMutation({
    mutationFn: (data: { title?: string; targetPosition?: string; status?: string; personalInfo?: Record<string, any> }) => updateCv(cvId, data),
    onSuccess: (response) => {
      // Direct cache update: Update the current CV in TanStack Query cache without triggering a background refetch loop
      if (response) {
        queryClient.setQueryData(['cv', cvId], response);
      }
    },
  });

  const addSectionMutation = useMutation({
    mutationFn: (data: { type: string; title?: string; content?: Record<string, unknown> }) => addSection(cvId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cv', cvId] });
    },
  });

  const updateSectionMutation = useMutation({
    mutationFn: ({ sectionId, data }: { sectionId: string; data: { title?: string; content?: Record<string, unknown>; visible?: boolean } }) => updateSection(cvId, sectionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cv', cvId] });
    },
  });

  const deleteSectionMutation = useMutation({
    mutationFn: (sectionId: string) => deleteSection(cvId, sectionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cv', cvId] });
    },
  });

  const reorderSectionsMutation = useMutation({
    mutationFn: (items: { sectionId: string; orderIndex: number }[]) => reorderSections(cvId, items),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cv', cvId] });
    },
  });

  return {
    cv: query.data?.data,
    isLoading: query.isLoading,
    isError: query.isError,
    updateCv: updateCvMutation.mutate,
    isUpdating: updateCvMutation.isPending,
    addSection: addSectionMutation.mutate,
    isAddingSection: addSectionMutation.isPending,
    updateSection: updateSectionMutation.mutate,
    isUpdatingSection: updateSectionMutation.isPending,
    deleteSection: deleteSectionMutation.mutate,
    isDeletingSection: deleteSectionMutation.isPending,
    reorderSections: reorderSectionsMutation.mutate,
    isReordering: reorderSectionsMutation.isPending,
  };
};
