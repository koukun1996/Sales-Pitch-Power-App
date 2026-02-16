import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { templateService } from '../services/templateService';
import { validateBody } from '../middleware/validateRequest';

const router = Router();

const createSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(10000),
});

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).max(10000).optional(),
});

// GET /api/templates
router.get('/templates', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const templates = await templateService.getAll();
    res.json(templates);
  } catch (err) {
    next(err);
  }
});

// GET /api/templates/:id
router.get('/templates/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const template = await templateService.getById(id);
    if (!template) {
      res.status(404).json({ error: 'Template not found' });
      return;
    }
    res.json(template);
  } catch (err) {
    next(err);
  }
});

// POST /api/templates
router.post('/templates', validateBody(createSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const template = await templateService.create(req.body);
    res.status(201).json(template);
  } catch (err) {
    if (err instanceof Error && err.message.includes('Maximum')) {
      res.status(409).json({ error: err.message });
      return;
    }
    next(err);
  }
});

// PUT /api/templates/:id
router.put('/templates/:id', validateBody(updateSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const template = await templateService.update(id, req.body);
    if (!template) {
      res.status(404).json({ error: 'Template not found' });
      return;
    }
    res.json(template);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/templates/:id
router.delete('/templates/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const deleted = await templateService.delete(id);
    if (!deleted) {
      res.status(404).json({ error: 'Template not found' });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export { router as templateRoutes };
