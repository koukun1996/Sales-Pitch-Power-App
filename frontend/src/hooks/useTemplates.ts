'use client';

import useSWR from 'swr';
import { TemplateWithStats, Template, CreateTemplateRequest, UpdateTemplateRequest } from '@sales-pitch/shared';
import { api } from '@/lib/api';

export function useTemplates() {
  const { data, error, isLoading, mutate } = useSWR<TemplateWithStats[]>(
    '/templates',
    () => api.get<TemplateWithStats[]>('/templates')
  );

  return {
    templates: data || [],
    isLoading,
    error,
    async createTemplate(req: CreateTemplateRequest) {
      const template = await api.post<Template>('/templates', req);
      await mutate();
      return template;
    },
    async updateTemplate(id: string, req: UpdateTemplateRequest) {
      const template = await api.put<Template>(`/templates/${id}`, req);
      await mutate();
      return template;
    },
    async deleteTemplate(id: string) {
      await api.delete(`/templates/${id}`);
      await mutate();
    },
    mutate,
  };
}

export function useTemplate(id: string) {
  const { data, error, isLoading } = useSWR<Template>(
    `/templates/${id}`,
    () => api.get<Template>(`/templates/${id}`)
  );

  return {
    template: data,
    isLoading,
    error,
  };
}
