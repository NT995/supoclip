import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../llm/llm.service';
import {
  ClusteringResultSchema,
  ClusteringResult,
  Timeline,
} from '../schemas/analysis.schema';

@Injectable()
export class ClusteringStep {
  private readonly logger = new Logger(ClusteringStep.name);

  constructor(private readonly llmService: LlmService) {}

  async execute(timeline: Timeline): Promise<ClusteringResult> {
    this.logger.log('Running thorough-mode Step 5: Collection clustering');

    const systemPrompt = `You are a content organization expert. Group related video segments into thematic collections. Each collection should have:
- A clear, descriptive title
- A brief summary of the theme
- A category label
- The indices of segments that belong to it

Segments can appear in multiple collections if relevant.

Respond with valid JSON: { "collections": [{ "title": string, "summary": string, "category": string, "segmentIndices": number[] }] }`;

    const userPrompt = `Group these video segments into thematic collections:

${JSON.stringify(timeline.segments, null, 2)}`;

    return this.llmService.generateStructured(
      systemPrompt,
      userPrompt,
      ClusteringResultSchema,
    );
  }
}
