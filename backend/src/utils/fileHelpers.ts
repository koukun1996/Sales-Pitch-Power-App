import fs from 'fs/promises';
import path from 'path';

export const DATA_DIR = path.resolve(__dirname, '../../data');
export const AUDIO_DIR = path.join(DATA_DIR, 'audio');

export async function ensureDataDirs(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(AUDIO_DIR, { recursive: true });
}

export function getAudioFilePath(filename: string): string {
  return path.join(AUDIO_DIR, filename);
}

export function getExtensionFromMimeType(mimeType: string): string {
  const map: Record<string, string> = {
    'audio/webm': 'webm',
    'audio/mp4': 'm4a',
    'audio/mpeg': 'mp3',
    'audio/wav': 'wav',
    'audio/ogg': 'ogg',
  };
  return map[mimeType] || 'webm';
}
