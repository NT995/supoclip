import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ClipService } from './clip.service';
import { TrimClipDto } from './dto/trim-clip.dto';
import { SplitClipDto } from './dto/split-clip.dto';
import { MergeClipsDto } from './dto/merge-clips.dto';

@ApiTags('clips')
@Controller('clips')
export class ClipController {
  constructor(private readonly clipService: ClipService) {}

  @Get()
  @ApiOperation({ summary: 'List clips for a project' })
  @ApiQuery({ name: 'projectId', required: true })
  findByProject(@Query('projectId') projectId: string) {
    return this.clipService.findByProject(projectId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get clip by ID' })
  findOne(@Param('id') id: string) {
    return this.clipService.findOne(id);
  }

  @Post(':id/trim')
  @ApiOperation({ summary: 'Trim a clip to new start/end times' })
  trim(@Param('id') id: string, @Body() dto: TrimClipDto) {
    return this.clipService.trim(id, dto);
  }

  @Post(':id/split')
  @ApiOperation({ summary: 'Split a clip at a given time' })
  split(@Param('id') id: string, @Body() dto: SplitClipDto) {
    return this.clipService.split(id, dto);
  }

  @Post('merge')
  @ApiOperation({ summary: 'Merge multiple clips into one' })
  merge(@Body() dto: MergeClipsDto) {
    return this.clipService.merge(dto);
  }

  @Patch(':id/sort-order')
  @ApiOperation({ summary: 'Update clip sort order' })
  updateSortOrder(
    @Param('id') id: string,
    @Body('sortOrder') sortOrder: number,
  ) {
    return this.clipService.updateSortOrder(id, sortOrder);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a clip' })
  remove(@Param('id') id: string) {
    return this.clipService.remove(id);
  }
}
