import { Injectable, Logger } from '@nestjs/common';
import { execFile } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs/promises';

const execFileAsync = promisify(execFile);

export interface CaptionStyle {
  fontFamily: string;
  fontSize: number;
  fontColor: string;
  backgroundColor?: string;
  position: 'top' | 'center' | 'bottom';
  style: 'word-by-word' | 'sentence' | 'karaoke';
}

export interface WordTiming {
  text: string;
  start: number;
  end: number;
}

@Injectable()
export class CaptionService {
  private readonly logger = new Logger(CaptionService.name);

  async renderCaptions(
    videoPath: string,
    outputPath: string,
    words: WordTiming[],
    style: CaptionStyle,
  ): Promise<string> {
    this.logger.log(`Rendering captions on ${videoPath}`);

    const srtPath = await this.generateSrt(words, style, outputPath);

    const yPosition = this.getYPosition(style.position);
    const fontColor = this.hexToAssColor(style.fontColor);
    const bgColor = style.backgroundColor
      ? this.hexToAssColor(style.backgroundColor)
      : '';

    const subtitleFilter = [
      `subtitles=${srtPath}`,
      `force_style='FontName=${style.fontFamily}`,
      `FontSize=${style.fontSize}`,
      `PrimaryColour=${fontColor}`,
      `Alignment=2`,
      `MarginV=${yPosition}`,
      bgColor ? `BackColour=${bgColor}` : '',
      `Bold=1'`,
    ]
      .filter(Boolean)
      .join(',');

    await execFileAsync('ffmpeg', [
      '-y',
      '-i', videoPath,
      '-vf', subtitleFilter,
      '-c:v', 'libx264',
      '-preset', 'fast',
      '-crf', '23',
      '-c:a', 'copy',
      outputPath,
    ]);

    await fs.unlink(srtPath).catch(() => {});

    this.logger.log(`Captions rendered to: ${outputPath}`);
    return outputPath;
  }

  private async generateSrt(
    words: WordTiming[],
    style: CaptionStyle,
    outputBase: string,
  ): Promise<string> {
    const srtPath = outputBase + '.srt';
    let srtContent = '';

    if (style.style === 'word-by-word') {
      // Each word as its own subtitle entry
      words.forEach((word, index) => {
        srtContent += `${index + 1}\n`;
        srtContent += `${this.formatSrtTime(word.start)} --> ${this.formatSrtTime(word.end)}\n`;
        srtContent += `${word.text}\n\n`;
      });
    } else if (style.style === 'sentence') {
      // Group words into sentences (~5s chunks)
      const groups = this.groupWordsIntoChunks(words, 5);
      groups.forEach((group, index) => {
        const text = group.map((w) => w.text).join(' ');
        srtContent += `${index + 1}\n`;
        srtContent += `${this.formatSrtTime(group[0].start)} --> ${this.formatSrtTime(group[group.length - 1].end)}\n`;
        srtContent += `${text}\n\n`;
      });
    } else if (style.style === 'karaoke') {
      // Group words with highlighted current word
      const groups = this.groupWordsIntoChunks(words, 3);
      let entryIndex = 1;
      for (const group of groups) {
        for (let i = 0; i < group.length; i++) {
          const text = group
            .map((w, j) =>
              j === i ? `<b>${w.text.toUpperCase()}</b>` : w.text,
            )
            .join(' ');
          srtContent += `${entryIndex}\n`;
          srtContent += `${this.formatSrtTime(group[i].start)} --> ${this.formatSrtTime(group[i].end)}\n`;
          srtContent += `${text}\n\n`;
          entryIndex++;
        }
      }
    }

    await fs.writeFile(srtPath, srtContent, 'utf-8');
    return srtPath;
  }

  private groupWordsIntoChunks(
    words: WordTiming[],
    maxDurationSeconds: number,
  ): WordTiming[][] {
    const groups: WordTiming[][] = [];
    let currentGroup: WordTiming[] = [];

    for (const word of words) {
      if (
        currentGroup.length > 0 &&
        word.start - currentGroup[0].start > maxDurationSeconds
      ) {
        groups.push(currentGroup);
        currentGroup = [];
      }
      currentGroup.push(word);
    }

    if (currentGroup.length > 0) {
      groups.push(currentGroup);
    }

    return groups;
  }

  private formatSrtTime(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')},${ms.toString().padStart(3, '0')}`;
  }

  private hexToAssColor(hex: string): string {
    const clean = hex.replace('#', '');
    if (clean.length === 6) {
      const r = clean.substring(0, 2);
      const g = clean.substring(2, 4);
      const b = clean.substring(4, 6);
      return `&H00${b}${g}${r}&`;
    }
    return `&H00FFFFFF&`;
  }

  private getYPosition(position: 'top' | 'center' | 'bottom'): number {
    switch (position) {
      case 'top':
        return 400;
      case 'center':
        return 200;
      case 'bottom':
        return 50;
    }
  }
}
