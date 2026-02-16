'use client';

import { useState } from 'react';
import { CreateTemplateRequest } from '@sales-pitch/shared';

interface TemplateFormProps {
  initialData?: { title: string; content: string };
  onSubmit: (data: CreateTemplateRequest) => Promise<void>;
  isLoading?: boolean;
}

export function TemplateForm({ initialData, onSubmit, isLoading = false }: TemplateFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!title.trim()) newErrors.title = 'Title is required';
    if (!content.trim()) newErrors.content = 'Content is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit({ title: title.trim(), content: content.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4">
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium text-gray-700">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give your pitch a name"
          className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.title ? 'border-red-400' : 'border-gray-300'
          }`}
          maxLength={200}
        />
        {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="content" className="mb-1 block text-sm font-medium text-gray-700">
          Sales Pitch
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your sales pitch here..."
          rows={12}
          className={`w-full resize-none rounded-xl border px-4 py-3 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.content ? 'border-red-400' : 'border-gray-300'
          }`}
          maxLength={10000}
        />
        {errors.content && <p className="mt-1 text-xs text-red-500">{errors.content}</p>}
        <p className="mt-1 text-right text-xs text-gray-400">{content.length} / 10000</p>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="rounded-xl bg-blue-500 px-4 py-3 font-medium text-white hover:bg-blue-600 disabled:opacity-50"
      >
        {isLoading ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}
