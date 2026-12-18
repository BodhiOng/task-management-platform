import { ForbiddenException } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { TaskPriority, TaskStatus } from '../database/entities/task.entity.js';
import { UserRole } from '../database/entities/user.entity.js';
import { TaskQueryDto } from './dto/task-query.dto.js';

describe('TasksService', () => {
  const tasks = {
    createQueryBuilder: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
  };
  const comments = {
    find: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
  };
  let service: TasksService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new TasksService(tasks as never, comments as never);
  });

  it('applies filtering, sorting, and pagination to task queries', async () => {
    const queryBuilder = {
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      take: vi.fn().mockReturnThis(),
      getManyAndCount: vi.fn().mockResolvedValue([[{ id: 'task-1' }], 21]),
    };
    tasks.createQueryBuilder.mockReturnValue(queryBuilder);
    const query = Object.assign(new TaskQueryDto(), {
      page: 3,
      limit: 10,
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      search: 'release',
      sortBy: 'title',
      sortOrder: 'ASC',
    } as const);

    const result = await service.list(query, {
      sub: 'admin-1',
      email: 'admin@example.com',
      role: UserRole.ADMIN,
    });

    expect(queryBuilder.skip).toHaveBeenCalledWith(20);
    expect(queryBuilder.take).toHaveBeenCalledWith(10);
    expect(queryBuilder.orderBy).toHaveBeenCalledWith('task.title', 'ASC');
    expect(result.meta).toEqual({ page: 3, limit: 10, total: 21, totalPages: 3 });
  });

  it('creates a comment for an existing task', async () => {
    const task = { id: 'task-1', archivedAt: null };
    const comment = { id: 'comment-1', body: 'Looks good' };
    tasks.findOne.mockResolvedValue(task);
    comments.create.mockReturnValue(comment);
    comments.save.mockResolvedValue(comment);

    await expect(
      service.createComment(
        'task-1',
        { body: ' Looks good ' },
        { sub: 'user-1', email: 'user@example.com', role: UserRole.USER },
      ),
    ).resolves.toEqual(comment);
    expect(comments.create).toHaveBeenCalledWith({
      body: 'Looks good',
      task,
      author: { id: 'user-1' },
    });
  });

  it('rejects task updates from users without ownership', async () => {
    tasks.findOne.mockResolvedValue({
      id: 'task-1',
      archivedAt: null,
      creator: { id: 'owner-1' },
      assignee: null,
    });

    await expect(
      service.update(
        'task-1',
        { title: 'Changed' },
        { sub: 'user-1', email: 'user@example.com', role: UserRole.USER },
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
