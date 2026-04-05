import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { Task, ProcessingMode } from '@prisma/client';

export interface ProcessVideoJobData {
  taskId: string;
  projectId: string;
  processingMode: ProcessingMode;
  fontFamily?: string;
  fontSize?: number;
  fontColor?: string;
  captionTemplate?: string;
  includeBroll: boolean;
}

@Injectable()
export class TaskService {
  private readonly logger = new Logger(TaskService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('video-processing') private readonly videoQueue: Queue,
  ) {}

  async create(dto: CreateTaskDto): Promise<Task> {
    const project = await this.prisma.project.findUnique({
      where: { id: dto.projectId },
    });

    if (!project) {
      throw new NotFoundException(`Project ${dto.projectId} not found`);
    }

    const task = await this.prisma.task.create({
      data: {
        projectId: dto.projectId,
        processingMode:
          (dto.processingMode as ProcessingMode) || ProcessingMode.FAST,
        fontFamily: dto.fontFamily,
        fontSize: dto.fontSize,
        fontColor: dto.fontColor,
        captionTemplate: dto.captionTemplate,
        includeBroll: dto.includeBroll ?? false,
      },
    });

    const jobData: ProcessVideoJobData = {
      taskId: task.id,
      projectId: dto.projectId,
      processingMode: task.processingMode,
      fontFamily: dto.fontFamily,
      fontSize: dto.fontSize,
      fontColor: dto.fontColor,
      captionTemplate: dto.captionTemplate,
      includeBroll: task.includeBroll,
    };

    await this.videoQueue.add('process-video', jobData, {
      jobId: task.id,
      attempts: 2,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: 100,
      removeOnFail: 50,
    });

    this.logger.log(`Task ${task.id} queued for project ${dto.projectId}`);
    return task;
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    return task;
  }

  async findByProject(projectId: string): Promise<Task[]> {
    return this.prisma.task.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateProgress(
    id: string,
    progress: number,
    currentStep: string,
  ): Promise<Task> {
    return this.prisma.task.update({
      where: { id },
      data: { progress, currentStep },
    });
  }

  async markCompleted(id: string): Promise<Task> {
    return this.prisma.task.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        progress: 100,
        completedAt: new Date(),
      },
    });
  }

  async markFailed(
    id: string,
    errorCode: string,
    errorMessage: string,
  ): Promise<Task> {
    return this.prisma.task.update({
      where: { id },
      data: {
        status: 'ERROR',
        errorCode,
        errorMessage,
      },
    });
  }

  async cancel(id: string): Promise<Task> {
    const task = await this.findOne(id);
    if (task.status === 'QUEUED' || task.status === 'PROCESSING') {
      const job = await this.videoQueue.getJob(id);
      if (job) {
        await job.remove();
      }
      return this.prisma.task.update({
        where: { id },
        data: { status: 'CANCELLED' },
      });
    }
    return task;
  }
}
