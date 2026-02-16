'use client';

import { use, useState, useCallback } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { RecordButton } from '@/components/recordings/RecordButton';
import { RecordingTimer } from '@/components/recordings/RecordingTimer';
import { RecordingList } from '@/components/recordings/RecordingList';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useTemplate } from '@/hooks/useTemplates';
import { useRecordings } from '@/hooks/useRecordings';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { saveAudioBlob } from '@/lib/indexeddb';
import { api } from '@/lib/api';
import { Recording } from '@sales-pitch/shared';

export default function TemplateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { template, isLoading: templateLoading } = useTemplate(id);
  const { recordings, isLoading: recordingsLoading, mutate } = useRecordings(id);
  const { state, duration, error: recError, startRecording, stopRecording } = useAudioRecorder();
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleStop = useCallback(async () => {
    const result = await stopRecording();
    if (!result) return;

    try {
      // Upload to server
      const formData = new FormData();
      const ext = result.mimeType.includes('webm') ? 'webm' : result.mimeType.includes('mp4') ? 'm4a' : 'wav';
      formData.append('audio', result.blob, `recording.${ext}`);
      formData.append('duration', String(result.duration));

      const recording = await api.post<Recording>(
        `/templates/${id}/recordings`,
        formData
      );

      // Save to IndexedDB for instant playback
      await saveAudioBlob(recording.id, result.blob);

      setUploadError(null);
      mutate();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    }
  }, [stopRecording, id, mutate]);

  if (templateLoading) return <LoadingSpinner />;
  if (!template) {
    return (
      <div className="min-h-dvh">
        <Header title="Not Found" showBack />
        <p className="p-4 text-center text-gray-500">Template not found</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Header
        title={template.title}
        showBack
        rightAction={
          <Link
            href={`/templates/${id}/edit`}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100"
            aria-label="Edit template"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
          </Link>
        }
      />

      {/* Template content */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        <div className="whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
          {template.content}
        </div>
      </div>

      {/* Recording controls */}
      <div className="flex-shrink-0 border-t border-gray-100 bg-white px-4 py-4">
        <div className="flex flex-col items-center gap-3">
          {state === 'recording' && <RecordingTimer duration={duration} />}
          {recError && <p className="text-xs text-red-500">{recError}</p>}
          {uploadError && <p className="text-xs text-red-500">{uploadError}</p>}
          <RecordButton state={state} onStart={startRecording} onStop={handleStop} />
        </div>
      </div>

      {/* Recordings list */}
      <div className="flex-shrink-0 border-t border-gray-200">
        <div className="px-4 py-3">
          <h2 className="text-sm font-bold text-gray-700">
            Practice Recordings ({recordings.length})
          </h2>
        </div>
        {recordingsLoading ? (
          <LoadingSpinner />
        ) : (
          <RecordingList recordings={recordings} templateId={id} />
        )}
      </div>
    </div>
  );
}
