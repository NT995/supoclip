import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../llm/llm.service';
import { OutlineSchema, Outline } from '../schemas/analysis.schema';

@Injectable()
export class OutlineStep {
  private readonly logger = new Logger(OutlineStep.name);

  constructor(private readonly llmService: LlmService) {}

  async execute(transcriptText: string): Promise<Outline> {
    this.logger.log('Running thorough-mode Step 1: Outline extraction');

    const systemPrompt = `You are an expert content analyst. Extract a structured outline from this video transcript. Identify all major topics discussed, their approximate timestamps, and key points.

Respond with valid JSON matching the schema: { "topics": [{ "title": string, "startTime": number, "endTime": number, "summary": string, "keyPoints": string[] }] }`;

    const userPrompt = `Extract a detailed topic outline from this transcript:

${transcriptText}`;

    return this.llmService.generateStructured(
      systemPrompt,
      userPrompt,
      OutlineSchema,
    );
  }
}
