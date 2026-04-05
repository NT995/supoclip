import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { Collection } from '@prisma/client';

@Injectable()
export class CollectionService {
  private readonly logger = new Logger(CollectionService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCollectionDto): Promise<Collection> {
    const collection = await this.prisma.collection.create({
      data: {
        projectId: dto.projectId,
        title: dto.title,
        summary: dto.summary,
        category: dto.category,
        sortOrder: dto.sortOrder ?? 0,
      },
    });

    if (dto.clipIds && dto.clipIds.length > 0) {
      await this.prisma.collectionClip.createMany({
        data: dto.clipIds.map((clipId, index) => ({
          collectionId: collection.id,
          clipId,
          sortOrder: index,
        })),
      });
    }

    this.logger.log(`Created collection: ${collection.title}`);
    return this.findOne(collection.id);
  }

  async findByProject(projectId: string): Promise<Collection[]> {
    return this.prisma.collection.findMany({
      where: { projectId },
      include: {
        clips: {
          include: { clip: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOne(id: string): Promise<Collection> {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
      include: {
        clips: {
          include: { clip: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!collection) {
      throw new NotFoundException(`Collection ${id} not found`);
    }

    return collection;
  }

  async addClip(collectionId: string, clipId: string): Promise<void> {
    const maxSort = await this.prisma.collectionClip.aggregate({
      where: { collectionId },
      _max: { sortOrder: true },
    });

    await this.prisma.collectionClip.create({
      data: {
        collectionId,
        clipId,
        sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
      },
    });
  }

  async removeClip(collectionId: string, clipId: string): Promise<void> {
    await this.prisma.collectionClip.delete({
      where: {
        collectionId_clipId: { collectionId, clipId },
      },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.collection.delete({ where: { id } });
    this.logger.log(`Deleted collection ${id}`);
  }
}
