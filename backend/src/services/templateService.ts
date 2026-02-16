import { Template, TemplateWithStats, CreateTemplateRequest, UpdateTemplateRequest, MAX_TEMPLATES } from '@sales-pitch/shared';
import { templateStore } from '../storage/templateStore';
import { recordingStore } from '../storage/recordingStore';
import { generateTemplateId } from '../utils/id';

export const templateService = {
  async getAll(): Promise<TemplateWithStats[]> {
    const templates = await templateStore.getAll();
    const results: TemplateWithStats[] = [];
    for (const t of templates) {
      const recordingCount = await recordingStore.countByTemplateId(t.id);
      const latestScore = await recordingStore.getLatestScoreByTemplateId(t.id);
      results.push({ ...t, recordingCount, latestScore });
    }
    return results;
  },

  async getById(id: string): Promise<Template | undefined> {
    return templateStore.getById(id);
  },

  async create(req: CreateTemplateRequest): Promise<Template> {
    const all = await templateStore.getAll();
    if (all.length >= MAX_TEMPLATES) {
      throw new Error(`Maximum of ${MAX_TEMPLATES} templates allowed`);
    }
    const now = new Date().toISOString();
    const template: Template = {
      id: generateTemplateId(),
      title: req.title,
      content: req.content,
      createdAt: now,
      updatedAt: now,
    };
    return templateStore.create(template);
  },

  async update(id: string, req: UpdateTemplateRequest): Promise<Template | undefined> {
    return templateStore.update(id, req);
  },

  async delete(id: string): Promise<boolean> {
    const deleted = await templateStore.delete(id);
    if (deleted) {
      await recordingStore.deleteByTemplateId(id);
    }
    return deleted;
  },
};
