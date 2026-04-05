import { Module } from '@nestjs/common';
import { VideoService } from './video.service';
import { FaceDetectionService } from './face-detection.service';
import { CaptionService } from './caption.service';

@Module({
  providers: [VideoService, FaceDetectionService, CaptionService],
  exports: [VideoService, FaceDetectionService, CaptionService],
})
export class VideoModule {}
