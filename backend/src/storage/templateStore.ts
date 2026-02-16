import { Template } from '@sales-pitch/shared';
import { JsonStore } from './jsonStore';

interface TemplateData {
  templates: Template[];
}

const store = new JsonStore<TemplateData>('templates.json', { templates: [] });

export const templateStore = {
  async getAll(): Promise<Template[]> {
    const data = await store.read();
    return data.templates;
  },

  async getById(id: string): Promise<Template | undefined> {
    const data = await store.read();
    return data.templates.find((t) => t.id === id);
  },

  async create(template: Template): Promise<Template> {
    await store.update((data) => ({
      templates: [...data.templates, template],
    }));
    return template;
  },

  async update(id: string, updates: Partial<Template>): Promise<Template | undefined> {
    let updated: Template | undefined;
    await store.update((data) => ({
      templates: data.templates.map((t) => {
        if (t.id === id) {
          updated = { ...t, ...updates, updatedAt: new Date().toISOString() };
          return updated;
        }
        return t;
      }),
    }));
    return updated;
  },

  async delete(id: string): Promise<boolean> {
    let found = false;
    await store.update((data) => {
      const filtered = data.templates.filter((t) => t.id !== id);
      found = filtered.length < data.templates.length;
      return { templates: filtered };
    });
    return found;
  },
};
