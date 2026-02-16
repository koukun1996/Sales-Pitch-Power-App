'use client';

import { use, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { AudioPlayer } from '@/components/recordings/AudioPlayer';
import { ScoreInput } from '@/components/recordings/ScoreInput';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useRecording } from '@/hooks/useRecordings';
import { useTemplate } from '@/hooks/useTemplates';
import { getAudioUrl } from '@/lib/indexeddb';
import { api } from '@/lib/api';

export default function RecordingPlaybackPage({
  params,
}: {
  params: Promise<{ id: string; recordingId: string }>;
}) {
  const { id: templateId, recordingId } = use(params);
  const router = useRouter();
  const { recording, isLoading } = useRecording(recordingId);
  const { template } = useTemplate(templateId);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (recording) {
      setScore(recording.score);
    }
  }, [recording]);

  useEffect(() => {
    let objectUrl: string | null = null;

    async function loadAudio() {
      // Try IndexedDB first
      const localUrl = await getAudioUrl(recordingId);
      if (localUrl) {
        objectUrl = localUrl;
        setAudioUrl(localUrl);
      } else {
        // Fallback to server
        setAudioUrl(api.getAudioUrl(recordingId));
      }
    }

    loadAudio();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [recordingId]);

  const handleScore = useCallback(async (newScore: number) => {
    setScore(newScore);
    setIsSaving(true);
    try {
      await api.patch(`/recordings/${recordingId}/score`, { score: newScore });
    } catch {
      // Revert on error
      setScore(recording?.score ?? null);
    } finally {
      setIsSaving(false);
    }
  }, [recordingId, recording?.score]);

  const handleDelete = async () => {
    try {
      await api.delete(`/recordings/${recordingId}`);
      router.back();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete recording');
    }
  };

  if (isLoading) return <LoadingSpinner />;
  if (!recording) {
    return (
      <div className="min-h-dvh">
        <Header title="Not Found" showBack />
        <p className="p-4 text-center text-gray-500">Recording not found</p>
      </div>
    );
  }

  const recordingDate = new Date(recording.createdAt).toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="min-h-dvh">
      <Header title="Recording" showBack />

      <div className="flex flex-col gap-4 p-4">
        <p className="text-center text-sm text-gray-500">{recordingDate}</p>

        {/* Audio Player */}
        <AudioPlayer audioUrl={audioUrl} />

        {/* Score Input */}
        <ScoreInput value={score} onChange={handleScore} isSaving={isSaving} />

        {/* Template content (collapsible) */}
        {template && (
          <div className="rounded-2xl border border-gray-200">
            <button
              onClick={() => setShowContent(!showContent)}
              className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-gray-700"
            >
              <span>Script</span>
              <svg
                className={`h-5 w-5 transition-transform ${showContent ? 'rotate-180' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {showContent && (
              <div className="border-t border-gray-200 px-4 py-3">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-600">
                  {template.content}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Delete button */}
        <button
          onClick={() => setShowDeleteDialog(true)}
          className="rounded-xl border border-red-300 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50"
        >
          Delete Recording
        </button>
      </div>

      <ConfirmDialog
        open={showDeleteDialog}
        title="Delete Recording"
        message="This recording will be permanently deleted. This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}
