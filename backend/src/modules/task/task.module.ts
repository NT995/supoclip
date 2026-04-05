import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { TaskController } from './task.controller';
import { TaskService } from './task.service';
import { WorkerModule } from '../worker/worker.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'video-processing' }),
    WorkerModule,
  ],
  controllers: [TaskController],
  providers: [TaskService],
  exports: [TaskService],
})
export class TaskModule {}
