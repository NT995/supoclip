import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../../../prisma/prisma.service';
import { PipelineService } from '../../pipeline/pipeline.service';
import { VideoService } from '../../video/video.service';
import { FaceDetectionService } from '../../video/face-detection.service';
import { CaptionService, WordTiming } from '../../video/caption.service';
import { ProgressService } from '../progress.service';
import { ProcessVideoJobData } from '../../task/task.service';
import * as path from 'path';

@Processor('video-processing', {
  concurrency: 2,
})
export class VideoProcessingProcessor extends WorkerHost {
  private readonly logger = new Logger(VideoProcessingProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly pipelineService: PipelineService,
    private readonly videoService: VideoService,
    private readonly faceDetectionService: FaceDetectionService,
    private readonly captionService: CaptionService,
    private readonly progressService: ProgressService,
  ) {
    super();
  }

  async process(job: Job<ProcessVideoJobData>): Promise<void> {
    const { taskId, projectId, processingMode, includeBroll } = job.data;
    this.logger.log(`Processing job ${job.id} for task ${taskId}`);

    const stageTimings: Record<string, number> = {};
    const stageStart = (name: string) => {
      stageTimings[`${name}_start`] = Date.now();
    };
    const stageEnd = (name: string) => {
      stageTimings[`${name}_end`] = Date.now();
      stageTimings[`${name}_duration`] =
        stageTimings[`${name}_end`] - stageTimings[`${name}_start`];
    };

    try {
      await this.prisma.task.update({
        where: { id: taskId },
        data: { status: 'PROCESSING', startedAt: new Date() },
      });

      const project = await this.prisma.project.findUniqueOrThrow({
        where: { id: projectId },
      });

      if (!project.videoPath) {
        throw new Error('Project has no video file');
      }

      // Step 1: Transcription
      stageStart('transcription');
      await this.updateProgress(taskId, 10, 'transcribing');
      const transcript = await this.pipelineService.transcribe(
        projectId,
        project.videoPath,
      );
      stageEnd('transcription');

      // Step 2: AI Analysis
      stageStart('analysis');
      await this.updateProgress(taskId, 30, 'analyzing');

      let clips;
      if (processingMode === 'FAST') {
        clips = await this.pipelineService.processFast(
          projectId,
          taskId,
          transcript,
        );
      } else {
        const result = await this.pipelineService.processThorough(
          projectId,
          taskId,
          transcript,
        );
        clips = result.clips;
      }
      stageEnd('analysis');

      // Step 3: Extract video clips
      stageStart('extraction');
      await this.updateProgress(taskId, 60, 'extracting_clips');

      const outputDir = path.join('/tmp', 'clipforge', projectId);
      for (let i = 0; i < clips.length; i++) {
        const clip = clips[i];
        const clipPath = path.join(outputDir, `clip-${clip.id}.mp4`);
        const thumbPath = path.join(outputDir, `thumb-${clip.id}.jpg`);

        // Face detection for smart cropping
        const facePositions =
          await this.faceDetectionService.sampleFacePositions(
            project.videoPath,
            clip.startTime,
            clip.endTime,
            3,
          );
        const avgFace =
          this.faceDetectionService.getAverageFacePosition(facePositions);

        // Extract clip
        const rawClipPath = path.join(outputDir, `raw-${clip.id}.mp4`);
        await this.videoService.extractClip({
          inputPath: project.videoPath,
          outputPath: rawClipPath,
          startTime: clip.startTime,
          endTime: clip.endTime,
        });

        // Convert to vertical with face tracking
        await this.videoService.convertToVertical(
          rawClipPath,
          clipPath,
          avgFace?.x,
          avgFace?.y,
        );

        // Generate thumbnail
        const midpoint = (clip.endTime - clip.startTime) / 2;
        await this.videoService.generateThumbnail(
          clipPath,
          thumbPath,
          midpoint,
        );

        // Apply captions if word timings available
        if (job.data.fontFamily || job.data.captionTemplate) {
          const words = (transcript.words as unknown as WordTiming[]) || [];
          const clipWords = words.filter(
            (w) => w.start >= clip.startTime && w.end <= clip.endTime,
          );

          if (clipWords.length > 0) {
            const captionedPath = path.join(
              outputDir,
              `captioned-${clip.id}.mp4`,
            );
            await this.captionService.renderCaptions(
              clipPath,
              captionedPath,
              clipWords.map((w) => ({
                ...w,
                start: w.start - clip.startTime,
                end: w.end - clip.startTime,
              })),
              {
                fontFamily: job.data.fontFamily || 'Montserrat',
                fontSize: job.data.fontSize || 48,
                fontColor: job.data.fontColor || '#FFFFFF',
                position: 'bottom',
                style: 'word-by-word',
              },
            );

            // Use captioned version
            await this.prisma.clip.update({
              where: { id: clip.id },
              data: { filePath: captionedPath, thumbnailPath: thumbPath },
            });
            continue;
          }
        }

        await this.prisma.clip.update({
          where: { id: clip.id },
          data: { filePath: clipPath, thumbnailPath: thumbPath },
        });

        const extractProgress =
          60 + Math.floor((i / clips.length) * 30);
        await this.updateProgress(
          taskId,
          extractProgress,
          `extracting_clip_${i + 1}_of_${clips.length}`,
        );
      }
      stageEnd('extraction');

      // Complete
      await this.prisma.task.update({
        where: { id: taskId },
        data: {
          status: 'COMPLETED',
          progress: 100,
          currentStep: 'completed',
          completedAt: new Date(),
          stageTimings: stageTimings as object,
        },
      });

      await this.prisma.project.update({
        where: { id: projectId },
        data: { status: 'COMPLETED' },
      });

      await this.progressService.publish({
        taskId,
        progress: 100,
        currentStep: 'completed',
        status: 'completed',
      });

      this.logger.log(`Task ${taskId} completed successfully`);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Task ${taskId} failed: ${errorMessage}`);

      await this.prisma.task.update({
        where: { id: taskId },
        data: {
          status: 'ERROR',
          errorCode: 'PROCESSING_ERROR',
          errorMessage,
          stageTimings: stageTimings as object,
        },
      });

      await this.prisma.project.update({
        where: { id: projectId },
        data: { status: 'ERROR' },
      });

      await this.progressService.publish({
        taskId,
        progress: 0,
        currentStep: 'error',
        status: 'error',
        errorCode: 'PROCESSING_ERROR',
        message: errorMessage,
      });

      throw error;
    }
  }

  private async updateProgress(
    taskId: string,
    progress: number,
    currentStep: string,
  ): Promise<void> {
    await this.prisma.task.update({
      where: { id: taskId },
      data: { progress, currentStep },
    });

    await this.progressService.publish({
      taskId,
      progress,
      currentStep,
      status: 'processing',
    });
  }
}
