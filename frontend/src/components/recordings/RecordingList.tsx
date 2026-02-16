'use client';

import { Recording } from '@sales-pitch/shared';
import { RecordingListItem } from './RecordingListItem';
import { EmptyState } from '@/components/ui/EmptyState';

interface RecordingListProps {
  recordings: Recording[];
  templateId: string;
}

export function RecordingList({ recordings, templateId }: RecordingListProps) {
  if (recordings.length === 0) {
    return <EmptyState message="No recordings yet. Tap the record button to start practicing!" />;
  }

  return (
    <div className="divide-y divide-gray-100">
      {recordings.map((r) => (
        <RecordingListItem key={r.id} recording={r} templateId={templateId} />
      ))}
    </div>
  );
}
