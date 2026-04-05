import { Injectable, Logger } from '@nestjs/common';
import { execFile } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs/promises';

const execFileAsync = promisify(execFile);

export interface ClipExtractionParams {
  inputPath: string;
  outputPath: string;
  startTime: number;
  endTime: number;
}

export interface VideoMetadata {
  duration: number;
  width: number;
  height: number;
  fps: number;
  codec: string;
}

@Injectable()
export class VideoService {
  private readonly logger = new Logger(VideoService.name);

  async getMetadata(videoPath: string): Promise<VideoMetadata> {
    this.logger.log(`Getting metadata for: ${videoPath}`);

    const { stdout } = await execFileAsync('ffprobe', [
      '-v', 'quiet',
      '-print_format', 'json',
      '-show_format',
      '-show_streams',
      videoPath,
    ]);

    const probe = JSON.parse(stdout);
    const videoStream = probe.streams?.find(
      (s: { codec_type: string }) => s.codec_type === 'video',
    );

    return {
      duration: parseFloat(probe.format?.duration || '0'),
      width: videoStream?.width || 0,
      height: videoStream?.height || 0,
      fps: videoStream?.r_frame_rate
        ? eval(videoStream.r_frame_rate)
        : 30,
      codec: videoStream?.codec_name || 'unknown',
    };
  }

  async extractClip(params: ClipExtractionParams): Promise<string> {
    const { inputPath, outputPath, startTime, endTime } = params;
    const duration = endTime - startTime;

    this.logger.log(
      `Extracting clip: ${startTime}s - ${endTime}s from ${inputPath}`,
    );

    const outputDir = path.dirname(outputPath);
    await fs.mkdir(outputDir, { recursive: true });

    await execFileAsync('ffmpeg', [
      '-y',
      '-ss', startTime.toString(),
      '-i', inputPath,
      '-t', duration.toString(),
      '-c:v', 'libx264',
      '-preset', 'fast',
      '-crf', '23',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-movflags', '+faststart',
      outputPath,
    ]);

    this.logger.log(`Clip extracted to: ${outputPath}`);
    return outputPath;
  }

  async generateThumbnail(
    videoPath: string,
    outputPath: string,
    timestamp: number,
  ): Promise<string> {
    this.logger.log(`Generating thumbnail at ${timestamp}s for ${videoPath}`);

    const outputDir = path.dirname(outputPath);
    await fs.mkdir(outputDir, { recursive: true });

    await execFileAsync('ffmpeg', [
      '-y',
      '-ss', timestamp.toString(),
      '-i', videoPath,
      '-vframes', '1',
      '-q:v', '2',
      '-vf', 'scale=480:-1',
      outputPath,
    ]);

    return outputPath;
  }

  async convertToVertical(
    inputPath: string,
    outputPath: string,
    faceX?: number,
    faceY?: number,
  ): Promise<string> {
    this.logger.log(`Converting to vertical: ${inputPath}`);

    const metadata = await this.getMetadata(inputPath);
    const targetWidth = 1080;
    const targetHeight = 1920;

    let cropX = Math.max(0, (metadata.width - metadata.height * 9 / 16) / 2);
    if (faceX !== undefined) {
      cropX = Math.max(
        0,
        Math.min(faceX - (metadata.height * 9) / 32, metadata.width - (metadata.height * 9) / 16),
      );
    }

    const cropW = Math.min(metadata.width, Math.floor(metadata.height * 9 / 16));
    const cropH = metadata.height;

    await execFileAsync('ffmpeg', [
      '-y',
      '-i', inputPath,
      '-vf', `crop=${cropW}:${cropH}:${Math.floor(cropX)}:0,scale=${targetWidth}:${targetHeight}`,
      '-c:v', 'libx264',
      '-preset', 'fast',
      '-crf', '23',
      '-c:a', 'aac',
      '-b:a', '128k',
      outputPath,
    ]);

    return outputPath;
  }

  async mergeClips(
    inputPaths: string[],
    outputPath: string,
  ): Promise<string> {
    this.logger.log(`Merging ${inputPaths.length} clips`);

    const listFile = outputPath + '.txt';
    const listContent = inputPaths
      .map((p) => `file '${p}'`)
      .join('\n');
    await fs.writeFile(listFile, listContent);

    await execFileAsync('ffmpeg', [
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', listFile,
      '-c', 'copy',
      outputPath,
    ]);

    await fs.unlink(listFile);
    return outputPath;
  }
}
