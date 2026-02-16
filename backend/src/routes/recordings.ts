import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { recordingService } from '../services/recordingService';
import { validateBody } from '../middleware/validateRequest';
import { AUDIO_DIR, ensureDataDirs } from '../utils/fileHelpers';

const router = Router();

const scoreSchema = z.object({
  score: z.number().int().min(1).max(5),
});

// Configure multer for audio uploads
const storage = multer.diskStorage({
  destination: async (_req, _file, cb) => {
    await ensureDataDirs();
    cb(null, AUDIO_DIR);
  },
  filename: (_req, file, cb) => {
    cb(null, `tmp_${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'));
    }
  },
});

// GET /api/templates/:templateId/recordings
router.get(
  '/templates/:templateId/recordings',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const templateId = req.params.templateId as string;
      const recordings = await recordingService.getByTemplateId(templateId);
      res.json(recordings);
    } catch (err) {
      if (err instanceof Error && err.message === 'Template not found') {
        res.status(404).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);

// POST /api/templates/:templateId/recordings
router.post(
  '/templates/:templateId/recordings',
  upload.single('audio'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'Audio file is required' });
        return;
      }
      const templateId = req.params.templateId as string;
      const duration = parseFloat(req.body.duration) || 0;
      const recording = await recordingService.create(templateId, req.file, duration);
      res.status(201).json(recording);
    } catch (err) {
      if (err instanceof Error && err.message === 'Template not found') {
        res.status(404).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);

// GET /api/recordings/:id
router.get('/recordings/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const recording = await recordingService.getById(id);
    if (!recording) {
      res.status(404).json({ error: 'Recording not found' });
      return;
    }
    res.json(recording);
  } catch (err) {
    next(err);
  }
});

// GET /api/recordings/:id/audio
router.get('/recordings/:id/audio', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const filePath = await recordingService.getAudioFilePath(id);
    if (!filePath) {
      res.status(404).json({ error: 'Audio file not found' });
      return;
    }

    const stat = fs.statSync(filePath);
    const recording = await recordingService.getById(id);
    const contentType = recording?.mimeType || 'audio/webm';

    // Support Range requests for seeking
    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
      const chunkSize = end - start + 1;

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': stat.size,
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
      });
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (err) {
    next(err);
  }
});

// PATCH /api/recordings/:id/score
router.patch(
  '/recordings/:id/score',
  validateBody(scoreSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const recording = await recordingService.score(id, req.body);
      if (!recording) {
        res.status(404).json({ error: 'Recording not found' });
        return;
      }
      res.json(recording);
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/recordings/:id
router.delete('/recordings/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const deleted = await recordingService.delete(id);
    if (!deleted) {
      res.status(404).json({ error: 'Recording not found' });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export { router as recordingRoutes };
