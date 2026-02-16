'use client';

import useSWR from 'swr';
import { Recording } from '@sales-pitch/shared';
import { api } from '@/lib/api';

export function useRecordings(templateId: string) {
  const { data, error, isLoading, mutate } = useSWR<Recording[]>(
    templateId ? `/templates/${templateId}/recordings` : null,
    () => api.get<Recording[]>(`/templates/${templateId}/recordings`)
  );

  return {
    recordings: data || [],
    isLoading,
    error,
    async scoreRecording(recordingId: string, score: number) {
      const recording = await api.patch<Recording>(
        `/recordings/${recordingId}/score`,
        { score }
      );
      await mutate();
      return recording;
    },
    async deleteRecording(recordingId: string) {
      await api.delete(`/recordings/${recordingId}`);
      await mutate();
    },
    mutate,
  };
}

export function useRecording(id: string) {
  const { data, error, isLoading } = useSWR<Recording>(
    id ? `/recordings/${id}` : null,
    () => api.get<Recording>(`/recordings/${id}`)
  );

  return {
    recording: data,
    isLoading,
    error,
  };
}
