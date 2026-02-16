'use client';

interface RecordingTimerProps {
  duration: number;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function RecordingTimer({ duration }: RecordingTimerProps) {
  return (
    <div className="text-center">
      <span className="font-mono text-2xl font-bold text-red-500">{formatTime(duration)}</span>
      <p className="mt-1 text-xs text-gray-400">Recording...</p>
    </div>
  );
}
