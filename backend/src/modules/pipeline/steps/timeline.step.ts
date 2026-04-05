import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../llm/llm.service';
import { TimelineSchema, Timeline, Outline } from '../schemas/analysis.schema';

@Injectable()
export class TimelineStep {
  private readonly logger = new Logger(TimelineStep.name);

  constructor(private readonly llmService: LlmService) {}

  async execute(transcriptText: string, outline: Outline): Promise<Timeline> {
    this.logger.log('Running thorough-mode Step 2: Timeline + segment selection');

    const systemPrompt = `You are an expert video editor. Given a transcript and its topic outline, identify specific segments (30-90 seconds each) that would make great standalone short-form clips.

For each segment, mark whether it's a highlight moment and classify the hook type.

Respond with valid JSON matching the schema: { "segments": [{ "startTime": number, "endTime": number, "text": string, "topicIndex": number, "isHighlight": boolean, "hookType": "question"|"statement"|"statistic"|"story"|"contrast"|"none" }] }`;

    const userPrompt = `Given this outline:
${JSON.stringify(outline, null, 2)}

And this transcript:
${transcriptText}

Identify the best 5-10 clip-worthy segments.`;

    return this.llmService.generateStructured(
      systemPrompt,
      userPrompt,
      TimelineSchema,
    );
  }
}
