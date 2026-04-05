import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TrimClipDto } from './dto/trim-clip.dto';
import { SplitClipDto } from './dto/split-clip.dto';
import { MergeClipsDto } from './dto/merge-clips.dto';
import { Clip } from '@prisma/client';

@Injectable()
export class ClipService {
  private readonly logger = new Logger(ClipService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findByProject(projectId: string): Promise<Clip[]> {
    return this.prisma.clip.findMany({
      where: { projectId },
      include: { collections: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOne(id: string): Promise<Clip> {
    const clip = await this.prisma.clip.findUnique({
      where: { id },
      include: { collections: true },
    });
    if (!clip) {
      throw new NotFoundException(`Clip ${id} not found`);
    }
    return clip;
  }

  async trim(id: string, dto: TrimClipDto): Promise<Clip> {
    const clip = await this.findOne(id);
    const duration = dto.endTime - dto.startTime;

    if (dto.startTime >= dto.endTime) {
      throw new Error('Start time must be less than end time');
    }

    this.logger.log(
      `Trimming clip ${id}: ${dto.startTime}s - ${dto.endTime}s`,
    );

    return this.prisma.clip.update({
      where: { id },
      data: {
        startTime: dto.startTime,
        endTime: dto.endTime,
        duration,
        filePath: null, // Needs re-rendering
      },
    });
  }

  async split(id: string, dto: SplitClipDto): Promise<[Clip, Clip]> {
    const clip = await this.findOne(id);

    if (dto.splitTime <= clip.startTime || dto.splitTime >= clip.endTime) {
      throw new Error('Split time must be within clip boundaries');
    }

    this.logger.log(`Splitting clip ${id} at ${dto.splitTime}s`);

    const firstHalf = await this.prisma.clip.update({
      where: { id },
      data: {
        endTime: dto.splitTime,
        duration: dto.splitTime - clip.startTime,
        filePath: null,
      },
    });

    const secondHalf = await this.prisma.clip.create({
      data: {
        projectId: clip.projectId,
        taskId: clip.taskId,
        title: `${clip.title} (part 2)`,
        text: clip.text,
        startTime: dto.splitTime,
        endTime: clip.endTime,
        duration: clip.endTime - dto.splitTime,
        hookScore: clip.hookScore,
        engagementScore: clip.engagementScore,
        valueScore: clip.valueScore,
        shareabilityScore: clip.shareabilityScore,
        totalScore: clip.totalScore,
        hookType: clip.hookType,
        sortOrder: clip.sortOrder + 1,
      },
    });

    return [firstHalf, secondHalf];
  }

  async merge(dto: MergeClipsDto): Promise<Clip> {
    const clips = await Promise.all(
      dto.clipIds.map((clipId) => this.findOne(clipId)),
    );

    const sorted = clips.sort((a, b) => a.startTime - b.startTime);
    const first = sorted[0];
    const last = sorted[sorted.length - 1];

    this.logger.log(`Merging ${clips.length} clips`);

    const merged = await this.prisma.clip.create({
      data: {
        projectId: first.projectId,
        taskId: first.taskId,
        title: `Merged: ${first.title}`,
        text: sorted.map((c) => c.text).join(' '),
        startTime: first.startTime,
        endTime: last.endTime,
        duration: last.endTime - first.startTime,
        sortOrder: first.sortOrder,
      },
    });

    return merged;
  }

  async updateSortOrder(id: string, sortOrder: number): Promise<Clip> {
    return this.prisma.clip.update({
      where: { id },
      data: { sortOrder },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.clip.delete({ where: { id } });
    this.logger.log(`Deleted clip ${id}`);
  }
}
