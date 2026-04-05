import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import type { Clip, ExportOptions } from '@/types';
import { toast } from 'sonner';

export function useClips(projectId: string | undefined) {
  return useQuery<Clip[]>({
    queryKey: ['clips', projectId],
    queryFn: async () => {
      const { data } = await api.get<Clip[]>(`/projects/${projectId}/clips`);
      return data;
    },
    enabled: !!projectId,
  });
}

export function useClip(clipId: string | undefined) {
  return useQuery<Clip>({
    queryKey: ['clips', 'detail', clipId],
    queryFn: async () => {
      const { data } = await api.get<Clip>(`/clips/${clipId}`);
      return data;
    },
    enabled: !!clipId,
  });
}

export function useTrimClip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      clipId,
      startTime,
      endTime,
    }: {
      clipId: string;
      startTime: number;
      endTime: number;
    }) => {
      const { data } = await api.post<Clip>(`/clips/${clipId}/trim`, {
        startTime,
        endTime,
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['clips', data.projectId] });
      toast.success('Clip trimmed');
    },
  });
}

export function useSplitClip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      clipId,
      splitTime,
    }: {
      clipId: string;
      splitTime: number;
    }) => {
      const { data } = await api.post<Clip[]>(`/clips/${clipId}/split`, {
        splitTime,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clips'] });
      toast.success('Clip split into two');
    },
  });
}

export function useMergeClips() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (clipIds: string[]) => {
      const { data } = await api.post<Clip>('/clips/merge', { clipIds });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['clips', data.projectId] });
      toast.success('Clips merged');
    },
  });
}

export function useExportClip() {
  return useMutation({
    mutationFn: async (options: ExportOptions) => {
      const { data } = await api.post<{ downloadUrl: string }>(
        `/clips/${options.clipId}/export`,
        options
      );
      return data;
    },
    onSuccess: () => {
      toast.success('Export started');
    },
  });
}

export function useReorderClips() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      projectId,
      clipIds,
    }: {
      projectId: string;
      clipIds: string[];
    }) => {
      await api.put(`/projects/${projectId}/clips/reorder`, { clipIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clips'] });
    },
  });
}
