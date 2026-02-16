// === Template ===
export interface Template {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateWithStats extends Template {
  recordingCount: number;
  latestScore: number | null;
}

// === Recording ===
export interface Recording {
  id: string;
  templateId: string;
  filename: string;
  mimeType: string;
  duration: number;
  fileSize: number;
  score: number | null;
  scoredAt: string | null;
  createdAt: string;
}

// === API Request Types ===
export interface CreateTemplateRequest {
  title: string;
  content: string;
}

export interface UpdateTemplateRequest {
  title?: string;
  content?: string;
}

export interface ScoreRecordingRequest {
  score: number;
}
