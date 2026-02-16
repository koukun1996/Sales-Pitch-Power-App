'use client';

import Link from 'next/link';
import { TemplateWithStats } from '@sales-pitch/shared';
import { StarRating } from '@/components/ui/StarRating';

interface TemplateCardProps {
  template: TemplateWithStats;
}

export function TemplateCard({ template }: TemplateCardProps) {
  const firstLine = template.content.split('\n')[0].trim();

  return (
    <Link
      href={`/templates/${template.id}`}
      className="flex flex-col rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md active:bg-gray-50"
    >
      <h3 className="truncate text-sm font-bold text-gray-900">{template.title}</h3>
      <p className="mt-1 line-clamp-2 text-xs text-gray-500">{firstLine}</p>
      <div className="mt-auto flex items-center justify-between pt-3">
        <span className="text-xs text-gray-400">{template.recordingCount} recordings</span>
        {template.latestScore !== null && (
          <StarRating value={template.latestScore} size="sm" readonly />
        )}
      </div>
    </Link>
  );
}
