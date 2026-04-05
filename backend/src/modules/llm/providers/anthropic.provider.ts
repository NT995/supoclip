import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { LlmResponse } from './openai.provider';

@Injectable()
export class AnthropicProvider {
  private readonly logger = new Logger(AnthropicProvider.name);
  private client: Anthropic | null = null;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('llm.anthropicApiKey');
    if (apiKey) {
      this.client = new Anthropic({ apiKey });
    }
  }

  isAvailable(): boolean {
    return this.client !== null;
  }

  async generate(
    systemPrompt: string,
    userPrompt: string,
    model?: string,
  ): Promise<LlmResponse> {
    if (!this.client) {
      throw new Error('Anthropic client not initialized - missing API key');
    }

    const resolvedModel =
      model || this.configService.get<string>('llm.model', 'claude-sonnet-4-20250514');

    this.logger.debug(`Generating with Anthropic model: ${resolvedModel}`);

    const response = await this.client.messages.create({
      model: resolvedModel,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const textBlock = response.content.find((block) => block.type === 'text');
    const content = textBlock && textBlock.type === 'text' ? textBlock.text : '';

    return {
      content,
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens:
          response.usage.input_tokens + response.usage.output_tokens,
      },
    };
  }
}
