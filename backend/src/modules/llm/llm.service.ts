import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';
import { OpenAIProvider, LlmResponse } from './providers/openai.provider';
import { AnthropicProvider } from './providers/anthropic.provider';
import { GoogleProvider } from './providers/google.provider';

export type LlmProvider = 'openai' | 'anthropic' | 'google';

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);
  private readonly defaultProvider: LlmProvider;

  constructor(
    private readonly configService: ConfigService,
    private readonly openaiProvider: OpenAIProvider,
    private readonly anthropicProvider: AnthropicProvider,
    private readonly googleProvider: GoogleProvider,
  ) {
    this.defaultProvider =
      (this.configService.get<string>('llm.provider') as LlmProvider) ||
      'openai';
    this.logger.log(`Default LLM provider: ${this.defaultProvider}`);
  }

  async generate(
    systemPrompt: string,
    userPrompt: string,
    options?: { provider?: LlmProvider; model?: string },
  ): Promise<LlmResponse> {
    const provider = options?.provider || this.defaultProvider;

    switch (provider) {
      case 'openai':
        return this.openaiProvider.generate(
          systemPrompt,
          userPrompt,
          options?.model,
        );
      case 'anthropic':
        return this.anthropicProvider.generate(
          systemPrompt,
          userPrompt,
          options?.model,
        );
      case 'google':
        return this.googleProvider.generate(
          systemPrompt,
          userPrompt,
          options?.model,
        );
      default:
        throw new Error(`Unknown LLM provider: ${provider}`);
    }
  }

  async generateStructured<T>(
    systemPrompt: string,
    userPrompt: string,
    schema: z.ZodType<T>,
    options?: { provider?: LlmProvider; model?: string },
  ): Promise<T> {
    const response = await this.generate(systemPrompt, userPrompt, options);

    let parsed: unknown;
    try {
      parsed = JSON.parse(response.content);
    } catch {
      this.logger.error('Failed to parse LLM response as JSON');
      this.logger.debug(`Raw response: ${response.content.slice(0, 500)}`);
      throw new Error('LLM response is not valid JSON');
    }

    const result = schema.safeParse(parsed);
    if (!result.success) {
      this.logger.error(`Zod validation failed: ${result.error.message}`);
      throw new Error(
        `LLM output validation failed: ${result.error.message}`,
      );
    }

    return result.data;
  }
}
