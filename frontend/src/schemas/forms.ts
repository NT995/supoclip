import { z } from 'zod';

export const createProjectSchema = z.object({
  url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  title: z.string().min(1, 'Title is required').max(200),
  processingMode: z.enum(['FAST', 'BALANCED', 'THOROUGH']).default('FAST'),
  category: z.enum(['knowledge', 'business', 'speech', 'entertainment', 'general']).default('general'),
  outputFormat: z.enum(['vertical', 'horizontal', 'both']).default('vertical'),
  fontFamily: z.string().optional(),
  fontSize: z.number().min(12).max(72).default(32),
  fontColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#FFFFFF'),
  captionTemplate: z.string().default('default'),
  includeBroll: z.boolean().default(false),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const trimClipSchema = z.object({
  startTime: z.number().min(0),
  endTime: z.number().min(0),
});

export type TrimClipInput = z.infer<typeof trimClipSchema>;

export const captionEditSchema = z.object({
  text: z.string().min(1),
  position: z.enum(['top', 'middle', 'bottom']).default('bottom'),
  fontFamily: z.string().default('Inter'),
  fontSize: z.number().min(12).max(72).default(32),
  fontColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#FFFFFF'),
  highlightColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#FFFF00'),
  highlightWords: z.array(z.string()).default([]),
});

export type CaptionEditInput = z.infer<typeof captionEditSchema>;

export const settingsSchema = z.object({
  defaultProcessingMode: z.enum(['FAST', 'BALANCED', 'THOROUGH']).default('FAST'),
  defaultFontFamily: z.string().default('Inter'),
  defaultFontSize: z.number().min(12).max(72).default(32),
  defaultFontColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#FFFFFF'),
  autoExportPreset: z.enum(['tiktok', 'reels', 'shorts']).default('tiktok'),
  includeBrollByDefault: z.boolean().default(false),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
