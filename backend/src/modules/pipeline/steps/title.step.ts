import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../llm/llm.service';
import {
  TitleResultSchema,
  TitleResult,
  Timeline,
} from '../schemas/analysis.schema';

@Injectable()
export class TitleStep {
  private readonly logger = new Logger(TitleStep.name);

  constructor(private readonly llmService: LlmService) {}

  async execute(timeline: Timeline): Promise<TitleResult> {
    this.logger.log('Running thorough-mode Step 4: Title generation');

    const systemPrompt = `You are a viral content title expert. Generate catchy, click-worthy titles for short-form video clips. Each title should:
- Be under 60 characters
- Create curiosity or emotional response
- Be accurate to the content
- Work well on TikTok, YouTube Shorts, and Instagram Reels

Also provide 2-3 alternative titles for each segment.

Respond with valid JSON: { "titles": [{ "segmentIndex": number, "title": string, "alternativeTitles": string[] }] }`;

    const userPrompt = `Generate viral titles for these video segments:

${JSON.stringify(timeline.segments, null, 2)}`;

    return this.llmService.generateStructured(
      systemPrompt,
      userPrompt,
      TitleResultSchema,
    );
  }
}
