import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.js';
import { Comment } from '../database/entities/comment.entity.js';
import { UserRole } from '../database/entities/user.entity.js';
import { Task } from '../database/entities/task.entity.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { TaskQueryDto } from './dto/task-query.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly tasks: Repository<Task>,
    @InjectRepository(Comment)
    private readonly comments: Repository<Comment>,
  ) {}

  async list(query: TaskQueryDto, user: AuthenticatedUser) {
    const queryBuilder = this.tasks
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.creator', 'creator')
      .leftJoinAndSelect('task.assignee', 'assignee')
      .where('task.archivedAt IS NULL');

    if (user.role !== UserRole.ADMIN) {
      queryBuilder.andWhere('(creator.id = :userId OR assignee.id = :userId)', {
        userId: user.sub,
      });
    }

    if (query.status) {
      queryBuilder.andWhere('task.status = :status', { status: query.status });
    }
    if (query.priority) {
      queryBuilder.andWhere('task.priority = :priority', { priority: query.priority });
    }
    if (query.search?.trim()) {
      queryBuilder.andWhere(
        '(task.title ILIKE :search OR task.description ILIKE :search)',
        { search: `%${query.search.trim()}%` },
      );
    }

    const sortColumns = {
      createdAt: 'task.createdAt',
      title: 'task.title',
      priority: 'task.priority',
      status: 'task.status',
    } as const;
    queryBuilder.orderBy(sortColumns[query.sortBy], query.sortOrder);

    const [data, total] = await queryBuilder
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();

    return {
      data,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  async findOne(id: string, user?: AuthenticatedUser) {
    const task = await this.tasks.findOne({
      where: { id },
      relations: { creator: true, assignee: true },
    });

    if (!task || task.archivedAt) {
      throw new NotFoundException('Task not found');
    }

    if (
      user &&
      user.role !== UserRole.ADMIN &&
      task.creator?.id !== user.sub &&
      task.assignee?.id !== user.sub
    ) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async create(dto: CreateTaskDto, user: AuthenticatedUser) {
    this.assertAssignmentPermission(dto.assigneeId, user);

    const task = this.tasks.create({
      title: dto.title.trim(),
      description: dto.description?.trim() ?? null,
      status: dto.status,
      priority: dto.priority,
      creator: { id: user.sub },
      assignee: dto.assigneeId ? { id: dto.assigneeId } : null,
    });

    return this.tasks.save(task);
  }

  async update(id: string, dto: UpdateTaskDto, user: AuthenticatedUser) {
    const task = await this.findOne(id, user);
    this.assertCanManage(task, user);
    this.assertAssignmentPermission(dto.assigneeId, user);

    if (dto.title !== undefined) task.title = dto.title.trim();
    if (dto.description !== undefined) task.description = dto.description.trim();
    if (dto.status !== undefined) task.status = dto.status;
    if (dto.priority !== undefined) task.priority = dto.priority;
    if (dto.assigneeId !== undefined) {
      task.assignee = dto.assigneeId
        ? ({ id: dto.assigneeId } as Task['assignee'])
        : null;
    }

    return this.tasks.save(task);
  }

  async archive(id: string, user: AuthenticatedUser) {
    const task = await this.findOne(id, user);
    this.assertCanManage(task, user);
    task.archivedAt = new Date();
    await this.tasks.save(task);
    return { message: 'Task archived' };
  }

  async listComments(taskId: string, user: AuthenticatedUser) {
    await this.findOne(taskId, user);
    return this.comments.find({
      where: { task: { id: taskId } },
      relations: { author: true },
      order: { createdAt: 'ASC' },
    });
  }

  async createComment(
    taskId: string,
    dto: CreateCommentDto,
    user: AuthenticatedUser,
  ) {
    const task = await this.findOne(taskId, user);
    const comment = this.comments.create({
      body: dto.body.trim(),
      task,
      author: { id: user.sub },
    });
    return this.comments.save(comment);
  }

  private assertCanManage(task: Task, user: AuthenticatedUser) {
    const isAdmin = user.role === UserRole.ADMIN;
    const isOwner = task.creator?.id === user.sub || task.assignee?.id === user.sub;

    if (!isAdmin && !isOwner) {
      throw new ForbiddenException('You do not have permission to manage this task');
    }
  }

  private assertAssignmentPermission(assigneeId: string | null | undefined, user: AuthenticatedUser) {
    if (
      assigneeId !== undefined &&
      assigneeId !== null &&
      user.role !== UserRole.ADMIN &&
      assigneeId !== user.sub
    ) {
      throw new ForbiddenException('Only admins can assign tasks');
    }
  }
}
