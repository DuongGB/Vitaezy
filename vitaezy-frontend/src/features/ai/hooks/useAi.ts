import { useMutation } from '@tanstack/react-query';
import { aiApi } from '../api/aiApi';


export const useRewriteText = () => {
  return useMutation({
    mutationFn: ({ text, tone, context }: { text: string; tone: string; context?: string }) =>
      aiApi.rewriteText(text, tone, context),
  });
};

export const useSuggestBulletPoints = () => {
  return useMutation({
    mutationFn: ({ jobDescription, experienceText }: { jobDescription: string; experienceText: string }) =>
      aiApi.suggestBulletPoints(jobDescription, experienceText),
  });
};

export const useMatchJd = () => {
  return useMutation({
    mutationFn: ({ cvId, jobDescription }: { cvId: string; jobDescription: string }) =>
      aiApi.matchJd(cvId, jobDescription),
  });
};

export const useSuggestSkills = () => {
  return useMutation({
    mutationFn: ({ currentRole, existingSkills }: { currentRole: string; existingSkills: string[] }) =>
      aiApi.suggestSkills(currentRole, existingSkills),
  });
};
