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
import { EventsService } from '../events/events.service.js';
import { TrackedEventName } from '../events/event-name.js';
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
  constructor(
    private readonly tasksService: TasksService,
    private readonly eventsService: EventsService,
  ) {}

  @Get()
  list(@Query() query: TaskQueryDto, @Request() request: AuthenticatedRequest) {
    return this.tasksService.list(query, request.user);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.tasksService.findOne(id, request.user);
  }

  @Post()
  async create(@Body() dto: CreateTaskDto, @Request() request: AuthenticatedRequest) {
    const task = await this.tasksService.create(dto, request.user);
    await this.eventsService.record({
      name: TrackedEventName.TASK_CREATED,
      userId: request.user.sub,
      sessionId: this.getSessionId(request),
      route: request.url,
      metadata: { taskId: task.id },
    });
    return task;
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTaskDto,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.updateAndTrack(id, dto, request);
  }

  @Delete(':id')
  archive(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.archiveAndTrack(id, request);
  }

  @Get(':taskId/comments')
  listComments(
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.tasksService.listComments(taskId, request.user);
  }

  @Post(':taskId/comments')
  createComment(
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Body() dto: CreateCommentDto,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.createCommentAndTrack(taskId, dto, request);
  }

  private async updateAndTrack(
    id: string,
    dto: UpdateTaskDto,
    request: AuthenticatedRequest,
  ) {
    const task = await this.tasksService.update(id, dto, request.user);
    await this.eventsService.record({
      name: TrackedEventName.TASK_UPDATED,
      userId: request.user.sub,
      sessionId: this.getSessionId(request),
      route: request.url,
      metadata: { taskId: id, fields: Object.keys(dto) },
    });
    return task;
  }

  private async archiveAndTrack(id: string, request: AuthenticatedRequest) {
    const result = await this.tasksService.archive(id, request.user);
    await this.eventsService.record({
      name: TrackedEventName.TASK_ARCHIVED,
      userId: request.user.sub,
      sessionId: this.getSessionId(request),
      route: request.url,
      metadata: { taskId: id },
    });
    return result;
  }

  private async createCommentAndTrack(
    taskId: string,
    dto: CreateCommentDto,
    request: AuthenticatedRequest,
  ) {
    const comment = await this.tasksService.createComment(taskId, dto, request.user);
    await this.eventsService.record({
      name: TrackedEventName.COMMENT_CREATED,
      userId: request.user.sub,
      sessionId: this.getSessionId(request),
      route: request.url,
      metadata: { taskId, commentId: comment.id },
    });
    return comment;
  }

  private getSessionId(request: AuthenticatedRequest) {
    const sessionId = request.headers['x-session-id'];
    return Array.isArray(sessionId) ? sessionId[0] : sessionId;
  }
}
