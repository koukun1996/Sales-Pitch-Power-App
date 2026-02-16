'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { TemplateForm } from '@/components/templates/TemplateForm';
import { useTemplates } from '@/hooks/useTemplates';

export default function NewTemplatePage() {
  const router = useRouter();
  const { createTemplate } = useTemplates();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: { title: string; content: string }) => {
    setIsLoading(true);
    try {
      await createTemplate(data);
      router.push('/');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create template');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-dvh">
      <Header title="New Template" showBack />
      <TemplateForm onSubmit={handleSubmit} isLoading={isLoading} />
    </div>
  );
}
