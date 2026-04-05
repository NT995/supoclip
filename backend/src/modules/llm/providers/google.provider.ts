import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { LlmResponse } from './openai.provider';

@Injectable()
export class GoogleProvider {
  private readonly logger = new Logger(GoogleProvider.name);
  private genAI: GoogleGenerativeAI | null = null;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('llm.googleApiKey');
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
    }
  }

  isAvailable(): boolean {
    return this.genAI !== null;
  }

  async generate(
    systemPrompt: string,
    userPrompt: string,
    model?: string,
  ): Promise<LlmResponse> {
    if (!this.genAI) {
      throw new Error('Google AI client not initialized - missing API key');
    }

    const resolvedModel =
      model || this.configService.get<string>('llm.model', 'gemini-1.5-pro');

    this.logger.debug(`Generating with Google model: ${resolvedModel}`);

    const generativeModel = this.genAI.getGenerativeModel({
      model: resolvedModel,
      systemInstruction: systemPrompt,
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json',
      },
    });

    const result = await generativeModel.generateContent(userPrompt);
    const response = result.response;
    const content = response.text();

    return {
      content,
      usage: response.usageMetadata
        ? {
            promptTokens: response.usageMetadata.promptTokenCount ?? 0,
            completionTokens: response.usageMetadata.candidatesTokenCount ?? 0,
            totalTokens: response.usageMetadata.totalTokenCount ?? 0,
          }
        : undefined,
    };
  }
}
