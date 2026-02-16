'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { TemplateForm } from '@/components/templates/TemplateForm';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useTemplate, useTemplates } from '@/hooks/useTemplates';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export default function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { template, isLoading } = useTemplate(id);
  const { updateTemplate, deleteTemplate } = useTemplates();
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleSubmit = async (data: { title: string; content: string }) => {
    setIsSaving(true);
    try {
      await updateTemplate(id, data);
      router.back();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update template');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTemplate(id);
      router.push('/');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete template');
    }
  };

  if (isLoading) return <LoadingSpinner />;
  if (!template) {
    return (
      <div className="min-h-dvh">
        <Header title="Not Found" showBack />
        <p className="p-4 text-center text-gray-500">Template not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh">
      <Header title="Edit Template" showBack />
      <TemplateForm
        initialData={{ title: template.title, content: template.content }}
        onSubmit={handleSubmit}
        isLoading={isSaving}
      />
      <div className="px-4 pb-8">
        <button
          onClick={() => setShowDeleteDialog(true)}
          className="w-full rounded-xl border border-red-300 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50"
        >
          Delete Template
        </button>
      </div>
      <ConfirmDialog
        open={showDeleteDialog}
        title="Delete Template"
        message="This will delete the template and all its recordings. This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}
