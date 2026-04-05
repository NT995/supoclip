export interface Project {
  id: string;
  title: string;
  sourceUrl?: string;
  sourceType: 'YOUTUBE' | 'UPLOAD';
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'ERROR';
  clips: Clip[];
  collections: Collection[];
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  status: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'ERROR' | 'CANCELLED';
  processingMode: 'FAST' | 'BALANCED' | 'THOROUGH';
  progress: number;
  currentStep?: string;
  fontFamily?: string;
  fontSize?: number;
  fontColor?: string;
  captionTemplate?: string;
  includeBroll: boolean;
  stageTimings?: Record<string, number>;
  createdAt: string;
}

export interface Clip {
  id: string;
  projectId: string;
  title: string;
  text?: string;
  startTime: number;
  endTime: number;
  duration: number;
  filePath?: string;
  thumbnailPath?: string;
  hookScore?: number;
  engagementScore?: number;
  valueScore?: number;
  shareabilityScore?: number;
  totalScore?: number;
  hookType?: string;
  reasoning?: string;
  sortOrder: number;
}

export interface Collection {
  id: string;
  projectId: string;
  title: string;
  summary?: string;
  category?: string;
  sortOrder: number;
  clips: Clip[];
}

export interface ViralityScore {
  hookScore: number;
  engagementScore: number;
  valueScore: number;
  shareabilityScore: number;
  total: number;
}

export type ExportPreset = 'tiktok' | 'reels' | 'shorts';

export type CaptionPosition = 'top' | 'middle' | 'bottom';

export type HookType = 'question' | 'statement' | 'statistic' | 'story' | 'contrast' | 'none';

export interface VideoEffects {
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  hue: number;
  zoom: number;
}

export interface CaptionTemplate {
  name: string;
  fontFamily: string;
  fontSize: number;
  fontColor: string;
  highlightColor: string;
  animation: 'none' | 'karaoke' | 'pop' | 'fade' | 'bounce';
}

export interface FontInfo {
  id: string;
  name: string;
  family: string;
  filePath: string;
}

export interface TaskProgress {
  progress: number;
  status: string;
  message: string;
  step: string;
}

export interface ExportOptions {
  preset: ExportPreset;
  clipId: string;
  effects?: VideoEffects;
  captionPosition?: CaptionPosition;
}
