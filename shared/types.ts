// Shared types between frontend and backend
// Import these in both projects

// === Enums ===

export type SourceType = 'YOUTUBE' | 'UPLOAD';
export type ProjectStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'ERROR';
export type TaskStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'ERROR' | 'CANCELLED';
export type ProcessingMode = 'FAST' | 'BALANCED' | 'THOROUGH';
export type HookType = 'question' | 'statement' | 'statistic' | 'story' | 'contrast' | 'none';
export type ExportPreset = 'tiktok' | 'reels' | 'shorts';
export type CaptionPosition = 'top' | 'middle' | 'bottom';
export type CaptionAnimation = 'none' | 'karaoke' | 'pop' | 'fade' | 'bounce';
export type ContentCategory = 'knowledge' | 'business' | 'speech' | 'entertainment' | 'general';
export type OutputFormat = 'vertical' | 'horizontal' | 'both';
export type FeedbackCategory = 'bug' | 'feature' | 'general' | 'sales';

// === Virality Scoring ===

export interface ViralityScore {
  hookScore: number;        // 0-25
  engagementScore: number;  // 0-25
  valueScore: number;       // 0-25
  shareabilityScore: number; // 0-25
  total: number;            // 0-100
}

// === Video Effects ===

export interface VideoEffects {
  brightness: number;  // 0-200, default 100
  contrast: number;    // 0-200, default 100
  saturation: number;  // 0-200, default 100
  blur: number;        // 0-20, default 0
  hue: number;         // 0-360, default 0
  zoom: number;        // 50-200, default 100
}

// === Caption Templates ===

export interface CaptionTemplate {
  name: string;
  displayName: string;
  fontFamily: string;
  fontSize: number;
  fontColor: string;
  highlightColor: string;
  strokeColor: string;
  strokeWidth: number;
  animation: CaptionAnimation;
  position: CaptionPosition;
}

// === Export Presets ===

export interface ExportPresetConfig {
  name: ExportPreset;
  width: number;
  height: number;
  videoBitrate: string;
  audioBitrate: string;
  fps: number;
}

export const EXPORT_PRESETS: Record<ExportPreset, ExportPresetConfig> = {
  tiktok: { name: 'tiktok', width: 1080, height: 1920, videoBitrate: '10M', audioBitrate: '192k', fps: 30 },
  reels: { name: 'reels', width: 1080, height: 1920, videoBitrate: '12M', audioBitrate: '192k', fps: 30 },
  shorts: { name: 'shorts', width: 1080, height: 1920, videoBitrate: '10M', audioBitrate: '192k', fps: 30 },
};

// === Caption Templates Registry ===

export const CAPTION_TEMPLATES: CaptionTemplate[] = [
  {
    name: 'default',
    displayName: 'Default',
    fontFamily: 'TikTokSans-Regular',
    fontSize: 32,
    fontColor: '#FFFFFF',
    highlightColor: '#FFD700',
    strokeColor: '#000000',
    strokeWidth: 2,
    animation: 'none',
    position: 'bottom',
  },
  {
    name: 'hormozi',
    displayName: 'Hormozi',
    fontFamily: 'THEBOLDFONT',
    fontSize: 40,
    fontColor: '#FFFFFF',
    highlightColor: '#00FF00',
    strokeColor: '#000000',
    strokeWidth: 3,
    animation: 'pop',
    position: 'middle',
  },
  {
    name: 'mrbeast',
    displayName: 'MrBeast',
    fontFamily: 'THEBOLDFONT',
    fontSize: 48,
    fontColor: '#FFFF00',
    highlightColor: '#FF0000',
    strokeColor: '#000000',
    strokeWidth: 4,
    animation: 'bounce',
    position: 'middle',
  },
  {
    name: 'minimal',
    displayName: 'Minimal',
    fontFamily: 'TikTokSans-Regular',
    fontSize: 28,
    fontColor: '#FFFFFF',
    highlightColor: '#CCCCCC',
    strokeColor: 'transparent',
    strokeWidth: 0,
    animation: 'fade',
    position: 'bottom',
  },
  {
    name: 'tiktok',
    displayName: 'TikTok',
    fontFamily: 'TikTokSans-Regular',
    fontSize: 36,
    fontColor: '#FFFFFF',
    highlightColor: '#FF1493',
    strokeColor: '#000000',
    strokeWidth: 2,
    animation: 'karaoke',
    position: 'bottom',
  },
  {
    name: 'neon',
    displayName: 'Neon',
    fontFamily: 'THEBOLDFONT',
    fontSize: 36,
    fontColor: '#00FFFF',
    highlightColor: '#FF00FF',
    strokeColor: '#000033',
    strokeWidth: 3,
    animation: 'pop',
    position: 'middle',
  },
  {
    name: 'podcast',
    displayName: 'Podcast',
    fontFamily: 'TikTokSans-Regular',
    fontSize: 30,
    fontColor: '#F0F0F0',
    highlightColor: '#4A90D9',
    strokeColor: '#1A1A1A',
    strokeWidth: 2,
    animation: 'fade',
    position: 'bottom',
  },
];

// === Word-Level Timing ===

export interface WordTiming {
  text: string;
  start: number;  // milliseconds
  end: number;    // milliseconds
  confidence: number;
  speaker?: string;
}

export interface Utterance {
  text: string;
  start: number;
  end: number;
  speaker?: string;
  words: WordTiming[];
}

// === SSE Progress Events ===

export interface ProgressEvent {
  type: 'status' | 'progress' | 'message' | 'close';
  taskId: string;
  status?: TaskStatus;
  progress?: number;       // 0-100
  message?: string;
  step?: string;
  clipData?: {
    id: string;
    title: string;
    filePath: string;
  };
}

// === AI Analysis Output ===

export interface AnalysisSegment {
  startTime: number;
  endTime: number;
  text: string;
  title: string;
  hookType: HookType;
  viralityScore: ViralityScore;
  reasoning: string;
  brollKeywords?: string[];
}

export interface TranscriptAnalysis {
  segments: AnalysisSegment[];
}

// === Pipeline Steps (Thorough Mode) ===

export interface OutlineItem {
  title: string;
  subtopics: string[];
  chunkIndex: number;
}

export interface TimelineEvent {
  topic: string;
  startTime: number;
  endTime: number;
  events: string[];
}

export interface CollectionGroup {
  title: string;
  summary: string;
  category?: string;
  clipIds: string[];
}
