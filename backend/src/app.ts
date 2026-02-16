import express from 'express';
import cors from 'cors';
import { templateRoutes } from './routes/templates';
import { recordingRoutes } from './routes/recordings';
import { errorHandler } from './middleware/errorHandler';

export const app = express();

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

app.use('/api', templateRoutes);
app.use('/api', recordingRoutes);

app.use(errorHandler);
