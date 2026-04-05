import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../llm/llm.service';
import {
  ScoringResultSchema,
  ScoringResult,
  Timeline,
} from '../schemas/analysis.schema';

@Injectable()
export class ScoringStep {
  private readonly logger = new Logger(ScoringStep.name);

  constructor(private readonly llmService: LlmService) {}

  async execute(timeline: Timeline): Promise<ScoringResult> {
    this.logger.log('Running thorough-mode Step 3: Virality scoring');

    const systemPrompt = `You are a social media virality expert. Score each video segment on 4 dimensions (0-25 each):

- hookScore: How attention-grabbing is the opening?
- engagementScore: Will viewers watch to the end?
- valueScore: Does the viewer learn something valuable?
- shareabilityScore: Would someone share this?

Provide detailed reasoning for each score.

Respond with valid JSON: { "scores": [{ "segmentIndex": number, "viralityScore": { "hookScore": number, "engagementScore": number, "valueScore": number, "shareabilityScore": number }, "reasoning": string }] }`;

    const userPrompt = `Score these segments for viral potential:

${JSON.stringify(timeline.segments, null, 2)}`;

    return this.llmService.generateStructured(
      systemPrompt,
      userPrompt,
      ScoringResultSchema,
    );
  }
}
