import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { CollectionService } from './collection.service';
import { CreateCollectionDto } from './dto/create-collection.dto';

@ApiTags('collections')
@Controller('collections')
export class CollectionController {
  constructor(private readonly collectionService: CollectionService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new collection' })
  create(@Body() dto: CreateCollectionDto) {
    return this.collectionService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List collections for a project' })
  @ApiQuery({ name: 'projectId', required: true })
  findByProject(@Query('projectId') projectId: string) {
    return this.collectionService.findByProject(projectId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a collection by ID' })
  findOne(@Param('id') id: string) {
    return this.collectionService.findOne(id);
  }

  @Post(':id/clips/:clipId')
  @ApiOperation({ summary: 'Add a clip to a collection' })
  addClip(@Param('id') id: string, @Param('clipId') clipId: string) {
    return this.collectionService.addClip(id, clipId);
  }

  @Delete(':id/clips/:clipId')
  @ApiOperation({ summary: 'Remove a clip from a collection' })
  removeClip(@Param('id') id: string, @Param('clipId') clipId: string) {
    return this.collectionService.removeClip(id, clipId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a collection' })
  remove(@Param('id') id: string) {
    return this.collectionService.remove(id);
  }
}
