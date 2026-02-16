'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { AudioRecorderManager, RecordingResult } from '@/lib/audio-recorder';

export type RecorderState = 'idle' | 'requesting' | 'recording' | 'saving' | 'error';

export function useAudioRecorder() {
  const [state, setState] = useState<RecorderState>('idle');
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const managerRef = useRef<AudioRecorderManager | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = useCallback(() => {
    setDuration(0);
    timerRef.current = setInterval(() => {
      setDuration((d) => d + 0.1);
    }, 100);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      setState('requesting');
      setError(null);
      const manager = new AudioRecorderManager();
      managerRef.current = manager;
      await manager.start();
      setState('recording');
      startTimer();
    } catch (err) {
      setState('error');
      setError(err instanceof Error ? err.message : 'Failed to start recording');
    }
  }, [startTimer]);

  const stopRecording = useCallback(async (): Promise<RecordingResult | null> => {
    if (!managerRef.current) return null;
    try {
      stopTimer();
      setState('saving');
      const result = await managerRef.current.stop();
      setState('idle');
      setDuration(0);
      return result;
    } catch (err) {
      setState('error');
      setError(err instanceof Error ? err.message : 'Failed to stop recording');
      return null;
    }
  }, [stopTimer]);

  useEffect(() => {
    return () => {
      stopTimer();
      managerRef.current?.cancel();
    };
  }, [stopTimer]);

  return {
    state,
    duration,
    error,
    startRecording,
    stopRecording,
  };
}
