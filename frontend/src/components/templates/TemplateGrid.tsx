'use client';

import Link from 'next/link';
import { TemplateWithStats, MAX_TEMPLATES } from '@sales-pitch/shared';
import { TemplateCard } from './TemplateCard';

interface TemplateGridProps {
  templates: TemplateWithStats[];
}

export function TemplateGrid({ templates }: TemplateGridProps) {
  const emptySlots = MAX_TEMPLATES - templates.length;

  return (
    <div className="grid grid-cols-2 gap-3 p-4">
      {templates.map((t) => (
        <TemplateCard key={t.id} template={t} />
      ))}
      {emptySlots > 0 && (
        <Link
          href="/templates/new"
          className="flex min-h-[140px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 text-gray-400 transition-colors hover:border-blue-400 hover:text-blue-500 active:bg-blue-50"
        >
          <svg className="mb-1 h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span className="text-sm font-medium">New Template</span>
        </Link>
      )}
    </div>
  );
}
