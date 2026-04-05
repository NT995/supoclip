import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  Sse,
  MessageEvent,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { Observable } from 'rxjs';
import { TaskService } from './task.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { ProgressService } from '../worker/progress.service';

@ApiTags('tasks')
@Controller('tasks')
export class TaskController {
  constructor(
    private readonly taskService: TaskService,
    private readonly progressService: ProgressService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create and queue a new processing task' })
  create(@Body() dto: CreateTaskDto) {
    return this.taskService.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get task status' })
  findOne(@Param('id') id: string) {
    return this.taskService.findOne(id);
  }

  @Get()
  @ApiOperation({ summary: 'List tasks by project' })
  @ApiQuery({ name: 'projectId', required: true })
  findByProject(@Query('projectId') projectId: string) {
    return this.taskService.findByProject(projectId);
  }

  @Sse(':id/progress')
  @ApiOperation({ summary: 'Subscribe to task progress via SSE' })
  progress(@Param('id') id: string): Observable<MessageEvent> {
    return this.progressService.subscribe(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancel a queued or processing task' })
  cancel(@Param('id') id: string) {
    return this.taskService.cancel(id);
  }
}
