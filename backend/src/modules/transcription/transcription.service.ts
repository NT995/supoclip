import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AssemblyAI, TranscriptUtterance, TranscriptWord } from 'assemblyai';

export interface TranscriptionResult {
  text: string;
  words: TranscriptionWord[];
  utterances: TranscriptionUtterance[];
}

export interface TranscriptionWord {
  text: string;
  start: number;
  end: number;
  confidence: number;
  speaker?: string;
}

export interface TranscriptionUtterance {
  text: string;
  start: number;
  end: number;
  speaker: string;
  confidence: number;
  words: TranscriptionWord[];
}

@Injectable()
export class TranscriptionService {
  private readonly logger = new Logger(TranscriptionService.name);
  private client: AssemblyAI | null = null;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('assemblyai.apiKey');
    if (apiKey) {
      this.client = new AssemblyAI({ apiKey });
    }
  }

  async transcribe(audioPath: string): Promise<TranscriptionResult> {
    if (!this.client) {
      throw new Error(
        'AssemblyAI client not initialized - missing ASSEMBLYAI_API_KEY',
      );
    }

    this.logger.log(`Starting transcription for: ${audioPath}`);

    const transcript = await this.client.transcripts.transcribe({
      audio: audioPath,
      speaker_labels: true,
      auto_chapters: false,
      language_detection: true,
    });

    if (transcript.status === 'error') {
      throw new Error(
        `Transcription failed: ${transcript.error || 'Unknown error'}`,
      );
    }

    const words: TranscriptionWord[] = (transcript.words || []).map(
      (w: TranscriptWord) => ({
        text: w.text,
        start: w.start / 1000, // Convert ms to seconds
        end: w.end / 1000,
        confidence: w.confidence,
        speaker: w.speaker,
      }),
    );

    const utterances: TranscriptionUtterance[] = (
      transcript.utterances || []
    ).map((u: TranscriptUtterance) => ({
      text: u.text,
      start: u.start / 1000,
      end: u.end / 1000,
      speaker: u.speaker,
      confidence: u.confidence,
      words: (u.words || []).map((w: TranscriptWord) => ({
        text: w.text,
        start: w.start / 1000,
        end: w.end / 1000,
        confidence: w.confidence,
        speaker: w.speaker,
      })),
    }));

    this.logger.log(
      `Transcription complete: ${words.length} words, ${utterances.length} utterances`,
    );

    return {
      text: transcript.text || '',
      words,
      utterances,
    };
  }
}
