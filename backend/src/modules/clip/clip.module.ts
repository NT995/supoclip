import { Module } from '@nestjs/common';
import { ClipController } from './clip.controller';
import { ClipService } from './clip.service';

@Module({
  controllers: [ClipController],
  providers: [ClipService],
  exports: [ClipService],
})
export class ClipModule {}
