import fs from 'fs/promises';
import path from 'path';
import { DATA_DIR, ensureDataDirs } from '../utils/fileHelpers';

const locks = new Map<string, Promise<void>>();

async function withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const current = locks.get(key) || Promise.resolve();
  let resolve: () => void;
  const next = new Promise<void>((r) => { resolve = r; });
  locks.set(key, next);
  await current;
  try {
    return await fn();
  } finally {
    resolve!();
  }
}

export class JsonStore<T> {
  private filePath: string;

  constructor(filename: string, private defaultData: T) {
    this.filePath = path.join(DATA_DIR, filename);
  }

  async read(): Promise<T> {
    await ensureDataDirs();
    try {
      const raw = await fs.readFile(this.filePath, 'utf-8');
      return JSON.parse(raw) as T;
    } catch {
      return structuredClone(this.defaultData);
    }
  }

  async write(data: T): Promise<void> {
    await ensureDataDirs();
    const tmpPath = this.filePath + '.tmp';
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
    await fs.rename(tmpPath, this.filePath);
  }

  async update(mutator: (data: T) => T): Promise<T> {
    return withLock(this.filePath, async () => {
      const data = await this.read();
      const updated = mutator(data);
      await this.write(updated);
      return updated;
    });
  }
}
