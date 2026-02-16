import { Recording } from '@sales-pitch/shared';
import { JsonStore } from './jsonStore';

interface RecordingData {
  recordings: Recording[];
}

const store = new JsonStore<RecordingData>('recordings.json', { recordings: [] });

export const recordingStore = {
  async getByTemplateId(templateId: string): Promise<Recording[]> {
    const data = await store.read();
    return data.recordings
      .filter((r) => r.templateId === templateId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getById(id: string): Promise<Recording | undefined> {
    const data = await store.read();
    return data.recordings.find((r) => r.id === id);
  },

  async create(recording: Recording): Promise<Recording> {
    await store.update((data) => ({
      recordings: [...data.recordings, recording],
    }));
    return recording;
  },

  async updateScore(id: string, score: number): Promise<Recording | undefined> {
    let updated: Recording | undefined;
    await store.update((data) => ({
      recordings: data.recordings.map((r) => {
        if (r.id === id) {
          updated = { ...r, score, scoredAt: new Date().toISOString() };
          return updated;
        }
        return r;
      }),
    }));
    return updated;
  },

  async delete(id: string): Promise<Recording | undefined> {
    let deleted: Recording | undefined;
    await store.update((data) => {
      deleted = data.recordings.find((r) => r.id === id);
      return {
        recordings: data.recordings.filter((r) => r.id !== id),
      };
    });
    return deleted;
  },

  async deleteByTemplateId(templateId: string): Promise<Recording[]> {
    let deletedRecordings: Recording[] = [];
    await store.update((data) => {
      deletedRecordings = data.recordings.filter((r) => r.templateId === templateId);
      return {
        recordings: data.recordings.filter((r) => r.templateId !== templateId),
      };
    });
    return deletedRecordings;
  },

  async countByTemplateId(templateId: string): Promise<number> {
    const data = await store.read();
    return data.recordings.filter((r) => r.templateId === templateId).length;
  },

  async getLatestScoreByTemplateId(templateId: string): Promise<number | null> {
    const data = await store.read();
    const scored = data.recordings
      .filter((r) => r.templateId === templateId && r.score !== null)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return scored.length > 0 ? scored[0].score : null;
  },
};
