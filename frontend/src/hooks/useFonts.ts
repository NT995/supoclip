import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import type { FontInfo } from '@/types';
import { toast } from 'sonner';

export function useFonts() {
  return useQuery<FontInfo[]>({
    queryKey: ['fonts'],
    queryFn: async () => {
      const { data } = await api.get<FontInfo[]>('/fonts');
      return data;
    },
  });
}

export function useUploadFont() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('font', file);
      const { data } = await api.post<FontInfo>('/fonts/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fonts'] });
      toast.success('Font uploaded');
    },
  });
}
