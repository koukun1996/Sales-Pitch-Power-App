'use client';

import Link from 'next/link';
import { Recording } from '@sales-pitch/shared';
import { StarRating } from '@/components/ui/StarRating';

interface RecordingListItemProps {
  recording: Recording;
  templateId: string;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatDate(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleDateString('ja-JP', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function RecordingListItem({ recording, templateId }: RecordingListItemProps) {
  return (
    <Link
      href={`/templates/${templateId}/recordings/${recording.id}`}
      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 active:bg-gray-100"
    >
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-50">
        <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-900">{formatDate(recording.createdAt)}</p>
        <p className="text-xs text-gray-400">{formatDuration(recording.duration)}</p>
      </div>
      <div className="flex-shrink-0">
        {recording.score !== null ? (
          <StarRating value={recording.score} size="sm" readonly />
        ) : (
          <span className="text-xs text-gray-300">Not scored</span>
        )}
      </div>
      <svg className="h-5 w-5 flex-shrink-0 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}
