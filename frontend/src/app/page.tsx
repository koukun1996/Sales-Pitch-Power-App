'use client';

import { Header } from '@/components/layout/Header';
import { TemplateGrid } from '@/components/templates/TemplateGrid';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useTemplates } from '@/hooks/useTemplates';

export default function HomePage() {
  const { templates, isLoading, error } = useTemplates();

  return (
    <div className="min-h-dvh">
      <Header title="Sales Pitch Power" />
      {isLoading ? (
        <LoadingSpinner />
      ) : error ? (
        <div className="p-4 text-center text-red-500">
          <p>Failed to load templates</p>
          <p className="mt-1 text-xs text-gray-400">Make sure the backend is running on port 3001</p>
        </div>
      ) : (
        <TemplateGrid templates={templates} />
      )}
    </div>
  );
}
