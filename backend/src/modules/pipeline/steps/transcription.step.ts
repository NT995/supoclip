import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { TranscriptionService } from '../../transcription/transcription.service';
import { Transcript } from '@prisma/client';
import * as crypto from 'crypto';

@Injectable()
export class TranscriptionStep {
  private readonly logger = new Logger(TranscriptionStep.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly transcriptionService: TranscriptionService,
  ) {}

  async execute(projectId: string, videoPath: string): Promise<Transcript> {
    this.logger.log(`Starting transcription for project ${projectId}`);

    const existing = await this.prisma.transcript.findUnique({
      where: { projectId },
    });

    if (existing) {
      this.logger.log(`Using existing transcript for project ${projectId}`);
      return existing;
    }

    const cacheKey = this.generateCacheKey(videoPath);

    const cached = await this.prisma.processingCache.findUnique({
      where: { cacheKey },
    });

    if (cached) {
      this.logger.log(`Cache hit for transcription: ${cacheKey}`);
      const data = cached.data as { text: string; words: unknown; utterances: unknown };
      return this.prisma.transcript.create({
        data: {
          projectId,
          text: data.text,
          words: data.words as object,
          utterances: data.utterances as object,
          cacheKey,
        },
      });
    }

    const result = await this.transcriptionService.transcribe(videoPath);

    const transcript = await this.prisma.transcript.create({
      data: {
        projectId,
        text: result.text,
        words: result.words as object,
        utterances: result.utterances as object,
        cacheKey,
      },
    });

    await this.prisma.processingCache.create({
      data: {
        cacheKey,
        cacheType: 'transcription',
        data: {
          text: result.text,
          words: result.words,
          utterances: result.utterances,
        } as object,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });

    this.logger.log(
      `Transcription complete for project ${projectId}: ${result.text.length} chars`,
    );

    return transcript;
  }

  private generateCacheKey(videoPath: string): string {
    return `transcription:${crypto.createHash('sha256').update(videoPath).digest('hex')}`;
  }
}
