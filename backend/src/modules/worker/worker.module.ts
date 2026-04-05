import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { VideoProcessingProcessor } from './processors/video-processing.processor';
import { ProgressService } from './progress.service';
import { PipelineModule } from '../pipeline/pipeline.module';
import { VideoModule } from '../video/video.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'video-processing' }),
    PipelineModule,
    VideoModule,
  ],
  providers: [VideoProcessingProcessor, ProgressService],
  exports: [ProgressService],
})
export class WorkerModule {}
