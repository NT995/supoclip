import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../llm/llm.service';
import {
  TranscriptAnalysisSchema,
  TranscriptAnalysis,
} from '../schemas/analysis.schema';

@Injectable()
export class AnalysisStep {
  private readonly logger = new Logger(AnalysisStep.name);

  constructor(private readonly llmService: LlmService) {}

  async execute(transcriptText: string): Promise<TranscriptAnalysis> {
    this.logger.log('Running fast-mode single-pass analysis');

    const systemPrompt = `You are an expert video editor and social media content strategist. Your job is to analyze video transcripts and identify the most viral-worthy segments for short-form content (30-90 seconds).

You must respond with valid JSON matching the required schema. Identify 3-7 segments that would make compelling standalone short-form clips.

For each segment:
- Choose exact start/end times from the transcript
- Write a catchy, clickable title
- Classify the hook type
- Score virality across 4 dimensions (each 0-25, totaling up to 100)
- Explain your reasoning
- Optionally suggest B-roll keywords

Virality scoring rubric:
- hookScore (0-25): How attention-grabbing is the opening? Does it create curiosity?
- engagementScore (0-25): Will viewers watch until the end? Is there a payoff?
- valueScore (0-25): Does the viewer learn something or gain insight?
- shareabilityScore (0-25): Would someone share this with friends?`;

    const userPrompt = `Analyze this transcript and extract the best short-form video segments:

${transcriptText}

Respond with JSON: { "segments": [...] }`;

    return this.llmService.generateStructured(
      systemPrompt,
      userPrompt,
      TranscriptAnalysisSchema,
    );
  }
}
