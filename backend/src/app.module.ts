import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import configuration from './common/config/configuration';
import { PrismaModule } from './prisma/prisma.module';
import { ProjectModule } from './modules/project/project.module';
import { TaskModule } from './modules/task/task.module';
import { ClipModule } from './modules/clip/clip.module';
import { CollectionModule } from './modules/collection/collection.module';
import { MediaModule } from './modules/media/media.module';
import { PipelineModule } from './modules/pipeline/pipeline.module';
import { LlmModule } from './modules/llm/llm.module';
import { VideoModule } from './modules/video/video.module';
import { TranscriptionModule } from './modules/transcription/transcription.module';
import { WorkerModule } from './modules/worker/worker.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
        },
      }),
    }),
    PrismaModule,
    ProjectModule,
    TaskModule,
    ClipModule,
    CollectionModule,
    MediaModule,
    PipelineModule,
    LlmModule,
    VideoModule,
    TranscriptionModule,
    WorkerModule,
  ],
})
export class AppModule {}
