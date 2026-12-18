import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request as ExpressRequest } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { TaskQueryDto } from './dto/task-query.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { TasksService } from './tasks.service.js';

type AuthenticatedRequest = ExpressRequest & { user: AuthenticatedUser };

@ApiTags('tasks')
@ApiBearerAuth()
@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  list(@Query() query: TaskQueryDto) {
    return this.tasksService.list(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.tasksService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateTaskDto, @Request() request: AuthenticatedRequest) {
    return this.tasksService.create(dto, request.user);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTaskDto,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.tasksService.update(id, dto, request.user);
  }

  @Delete(':id')
  archive(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.tasksService.archive(id, request.user);
  }

  @Get(':taskId/comments')
  listComments(@Param('taskId', ParseUUIDPipe) taskId: string) {
    return this.tasksService.listComments(taskId);
  }

  @Post(':taskId/comments')
  createComment(
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Body() dto: CreateCommentDto,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.tasksService.createComment(taskId, dto, request.user);
  }
}
