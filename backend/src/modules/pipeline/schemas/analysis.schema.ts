import { z } from 'zod';

export const ViralityScoreSchema = z.object({
  hookScore: z.number().min(0).max(25),
  engagementScore: z.number().min(0).max(25),
  valueScore: z.number().min(0).max(25),
  shareabilityScore: z.number().min(0).max(25),
});

export type ViralityScore = z.infer<typeof ViralityScoreSchema>;

export const SegmentSchema = z.object({
  startTime: z.number(),
  endTime: z.number(),
  text: z.string(),
  title: z.string(),
  hookType: z.enum([
    'question',
    'statement',
    'statistic',
    'story',
    'contrast',
    'none',
  ]),
  viralityScore: ViralityScoreSchema,
  reasoning: z.string(),
  brollKeywords: z.array(z.string()).optional(),
});

export type Segment = z.infer<typeof SegmentSchema>;

export const TranscriptAnalysisSchema = z.object({
  segments: z.array(SegmentSchema).min(3).max(7),
});

export type TranscriptAnalysis = z.infer<typeof TranscriptAnalysisSchema>;

export const OutlineSchema = z.object({
  topics: z.array(
    z.object({
      title: z.string(),
      startTime: z.number(),
      endTime: z.number(),
      summary: z.string(),
      keyPoints: z.array(z.string()),
    }),
  ),
});

export type Outline = z.infer<typeof OutlineSchema>;

export const TimelineSchema = z.object({
  segments: z.array(
    z.object({
      startTime: z.number(),
      endTime: z.number(),
      text: z.string(),
      topicIndex: z.number(),
      isHighlight: z.boolean(),
      hookType: z.enum([
        'question',
        'statement',
        'statistic',
        'story',
        'contrast',
        'none',
      ]),
    }),
  ),
});

export type Timeline = z.infer<typeof TimelineSchema>;

export const ScoringResultSchema = z.object({
  scores: z.array(
    z.object({
      segmentIndex: z.number(),
      viralityScore: ViralityScoreSchema,
      reasoning: z.string(),
    }),
  ),
});

export type ScoringResult = z.infer<typeof ScoringResultSchema>;

export const TitleResultSchema = z.object({
  titles: z.array(
    z.object({
      segmentIndex: z.number(),
      title: z.string(),
      alternativeTitles: z.array(z.string()),
    }),
  ),
});

export type TitleResult = z.infer<typeof TitleResultSchema>;

export const ClusteringResultSchema = z.object({
  collections: z.array(
    z.object({
      title: z.string(),
      summary: z.string(),
      category: z.string(),
      segmentIndices: z.array(z.number()),
    }),
  ),
});

export type ClusteringResult = z.infer<typeof ClusteringResultSchema>;
