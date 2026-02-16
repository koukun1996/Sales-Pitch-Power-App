import { Recording, ScoreRecordingRequest, MIN_SCORE, MAX_SCORE } from '@sales-pitch/shared';
import { recordingStore } from '../storage/recordingStore';
import { templateStore } from '../storage/templateStore';
import { generateRecordingId } from '../utils/id';
import { getExtensionFromMimeType, getAudioFilePath } from '../utils/fileHelpers';
import fs from 'fs/promises';
import path from 'path';

export const recordingService = {
  async getByTemplateId(templateId: string): Promise<Recording[]> {
    const template = await templateStore.getById(templateId);
    if (!template) {
      throw new Error('Template not found');
    }
    return recordingStore.getByTemplateId(templateId);
  },

  async getById(id: string): Promise<Recording | undefined> {
    return recordingStore.getById(id);
  },

  async create(
    templateId: string,
    file: Express.Multer.File,
    duration: number
  ): Promise<Recording> {
    const template = await templateStore.getById(templateId);
    if (!template) {
      throw new Error('Template not found');
    }

    const id = generateRecordingId();
    const ext = getExtensionFromMimeType(file.mimetype);
    const filename = `${id}.${ext}`;
    const destPath = getAudioFilePath(filename);

    // Move file from multer temp to audio directory
    await fs.rename(file.path, destPath);

    const recording: Recording = {
      id,
      templateId,
      filename,
      mimeType: file.mimetype,
      duration,
      fileSize: file.size,
      score: null,
      scoredAt: null,
      createdAt: new Date().toISOString(),
    };

    return recordingStore.create(recording);
  },

  async score(id: string, req: ScoreRecordingRequest): Promise<Recording | undefined> {
    if (req.score < MIN_SCORE || req.score > MAX_SCORE) {
      throw new Error(`Score must be between ${MIN_SCORE} and ${MAX_SCORE}`);
    }
    return recordingStore.updateScore(id, req.score);
  },

  async delete(id: string): Promise<boolean> {
    const recording = await recordingStore.delete(id);
    if (recording) {
      const filePath = getAudioFilePath(recording.filename);
      try {
        await fs.unlink(filePath);
      } catch {
        // File may already be deleted
      }
      return true;
    }
    return false;
  },

  async getAudioFilePath(id: string): Promise<string | null> {
    const recording = await recordingStore.getById(id);
    if (!recording) return null;
    const filePath = getAudioFilePath(recording.filename);
    try {
      await fs.access(filePath);
      return filePath;
    } catch {
      return null;
    }
  },
};
