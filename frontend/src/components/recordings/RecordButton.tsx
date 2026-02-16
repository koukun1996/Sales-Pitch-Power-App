'use client';

import { RecorderState } from '@/hooks/useAudioRecorder';

interface RecordButtonProps {
  state: RecorderState;
  onStart: () => void;
  onStop: () => void;
}

export function RecordButton({ state, onStart, onStop }: RecordButtonProps) {
  const isRecording = state === 'recording';
  const isDisabled = state === 'saving' || state === 'requesting';

  return (
    <button
      onClick={isRecording ? onStop : onStart}
      disabled={isDisabled}
      className={`relative flex h-20 w-20 items-center justify-center rounded-full transition-all ${
        isRecording
          ? 'bg-red-500 shadow-lg shadow-red-200 animate-pulse'
          : isDisabled
            ? 'bg-gray-300'
            : 'bg-red-500 shadow-lg shadow-red-200 hover:bg-red-600 active:scale-95'
      }`}
      aria-label={isRecording ? 'Stop recording' : 'Start recording'}
    >
      {isRecording ? (
        <svg className="h-8 w-8 text-white" fill="currentColor" viewBox="0 0 24 24">
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      ) : state === 'saving' ? (
        <div className="h-6 w-6 animate-spin rounded-full border-3 border-white border-t-transparent" />
      ) : (
        <svg className="h-8 w-8 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
          <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
        </svg>
      )}
    </button>
  );
}
