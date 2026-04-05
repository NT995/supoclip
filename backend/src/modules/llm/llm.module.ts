import { Module } from '@nestjs/common';
import { LlmService } from './llm.service';
import { OpenAIProvider } from './providers/openai.provider';
import { AnthropicProvider } from './providers/anthropic.provider';
import { GoogleProvider } from './providers/google.provider';

@Module({
  providers: [LlmService, OpenAIProvider, AnthropicProvider, GoogleProvider],
  exports: [LlmService],
})
export class LlmModule {}
