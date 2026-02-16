'use client';

import { MAX_SCORE } from '@sales-pitch/shared';

interface StarRatingProps {
  value: number | null;
  onChange?: (value: number) => void;
  size?: 'sm' | 'md' | 'lg';
  readonly?: boolean;
}

const sizeMap = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-10 w-10',
};

const touchMap = {
  sm: 'p-0.5',
  md: 'p-1',
  lg: 'p-2',
};

export function StarRating({ value, onChange, size = 'md', readonly = false }: StarRatingProps) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: MAX_SCORE }, (_, i) => {
        const starValue = i + 1;
        const filled = value !== null && starValue <= value;
        return (
          <button
            key={starValue}
            type="button"
            disabled={readonly}
            onClick={() => onChange?.(starValue)}
            className={`${touchMap[size]} ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} transition-transform`}
            aria-label={`${starValue} star`}
          >
            <svg
              className={`${sizeMap[size]} ${filled ? 'text-yellow-400' : 'text-gray-300'}`}
              fill={filled ? 'currentColor' : 'none'}
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={filled ? 0 : 1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
              />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
