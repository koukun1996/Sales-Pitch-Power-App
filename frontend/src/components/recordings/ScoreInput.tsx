'use client';

import { StarRating } from '@/components/ui/StarRating';

interface ScoreInputProps {
  value: number | null;
  onChange: (score: number) => void;
  isSaving?: boolean;
}

export function ScoreInput({ value, onChange, isSaving = false }: ScoreInputProps) {
  return (
    <div className="rounded-2xl bg-gray-50 p-6 text-center">
      <p className="mb-3 text-sm font-medium text-gray-700">
        {value !== null ? 'Your Rating' : 'Rate this practice'}
      </p>
      <div className="flex justify-center">
        <StarRating value={value} onChange={onChange} size="lg" />
      </div>
      {isSaving && <p className="mt-2 text-xs text-gray-400">Saving...</p>}
    </div>
  );
}
