import { Injectable, Logger } from '@nestjs/common';
import { execFile } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs/promises';

const execFileAsync = promisify(execFile);

export interface FaceRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
}

export interface FaceDetectionResult {
  faces: FaceRegion[];
  primaryFaceCenter?: { x: number; y: number };
}

@Injectable()
export class FaceDetectionService {
  private readonly logger = new Logger(FaceDetectionService.name);

  async detectFaces(
    videoPath: string,
    timestamp: number,
  ): Promise<FaceDetectionResult> {
    this.logger.log(`Detecting faces at ${timestamp}s in ${videoPath}`);

    const tmpDir = path.join('/tmp', 'clipforge-faces');
    await fs.mkdir(tmpDir, { recursive: true });
    const framePath = path.join(tmpDir, `frame-${Date.now()}.jpg`);

    try {
      await execFileAsync('ffmpeg', [
        '-y',
        '-ss', timestamp.toString(),
        '-i', videoPath,
        '-vframes', '1',
        '-q:v', '2',
        framePath,
      ]);

      // Face detection using FFmpeg's built-in drawbox metadata or
      // external cascade classifier. For production, integrate with
      // a proper face detection library (e.g., face-api.js or sharp + ONNX).
      // This is a heuristic fallback: assume face is centered in the upper third.
      const faces = await this.heuristicFaceDetection(framePath);

      return {
        faces,
        primaryFaceCenter: faces.length > 0
          ? {
              x: faces[0].x + faces[0].width / 2,
              y: faces[0].y + faces[0].height / 2,
            }
          : undefined,
      };
    } finally {
      await fs.unlink(framePath).catch(() => {});
    }
  }

  async sampleFacePositions(
    videoPath: string,
    startTime: number,
    endTime: number,
    sampleCount: number = 5,
  ): Promise<{ x: number; y: number }[]> {
    const duration = endTime - startTime;
    const interval = duration / (sampleCount + 1);
    const positions: { x: number; y: number }[] = [];

    for (let i = 1; i <= sampleCount; i++) {
      const timestamp = startTime + interval * i;
      const result = await this.detectFaces(videoPath, timestamp);
      if (result.primaryFaceCenter) {
        positions.push(result.primaryFaceCenter);
      }
    }

    return positions;
  }

  getAverageFacePosition(
    positions: { x: number; y: number }[],
  ): { x: number; y: number } | undefined {
    if (positions.length === 0) return undefined;

    const avgX =
      positions.reduce((sum, p) => sum + p.x, 0) / positions.length;
    const avgY =
      positions.reduce((sum, p) => sum + p.y, 0) / positions.length;

    return { x: Math.round(avgX), y: Math.round(avgY) };
  }

  private async heuristicFaceDetection(
    framePath: string,
  ): Promise<FaceRegion[]> {
    // Heuristic: assume primary speaker face is in center-upper region.
    // In production, replace with actual ML-based face detection.
    try {
      const sharp = await import('sharp');
      const metadata = await sharp.default(framePath).metadata();
      const width = metadata.width || 1920;
      const height = metadata.height || 1080;

      return [
        {
          x: Math.floor(width * 0.35),
          y: Math.floor(height * 0.1),
          width: Math.floor(width * 0.3),
          height: Math.floor(height * 0.35),
          confidence: 0.5, // Low confidence for heuristic
        },
      ];
    } catch {
      this.logger.warn('Heuristic face detection failed, returning empty');
      return [];
    }
  }
}
