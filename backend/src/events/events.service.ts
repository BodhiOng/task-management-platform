import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../database/entities/event.entity.js';
import { EventQueryDto } from './dto/event-query.dto.js';
import { TrackedEventName } from './event-name.js';

export interface RecordEventInput {
  name: TrackedEventName;
  userId?: string;
  sessionId?: string;
  route?: string;
  metadata?: Record<string, unknown>;
}

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordhash',
  'token',
  'accessToken',
  'refreshToken',
  'authorization',
  'cookie',
  'secret',
]);

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private readonly events: Repository<Event>,
  ) {}

  async record(input: RecordEventInput): Promise<void> {
    try {
      await this.events.save(
        this.events.create({
          name: input.name,
          user: input.userId ? ({ id: input.userId } as Event['user']) : null,
          sessionId: input.sessionId?.slice(0, 100) ?? null,
          route: input.route?.slice(0, 500) ?? null,
          metadata: this.sanitizeMetadata(input.metadata ?? {}),
        }),
      );
    } catch (error) {
      console.warn('Event tracking failed', error);
    }
  }

  async list(query: EventQueryDto) {
    const queryBuilder = this.events
      .createQueryBuilder('event')
      .leftJoinAndSelect('event.user', 'user')
      .orderBy('event.createdAt', 'DESC');

    if (query.name) {
      queryBuilder.andWhere('event.name = :name', { name: query.name });
    }
    if (query.from) {
      queryBuilder.andWhere('event.createdAt >= :from', { from: query.from });
    }
    if (query.to) {
      queryBuilder.andWhere('event.createdAt <= :to', { to: query.to });
    }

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

  private sanitizeMetadata(
    value: Record<string, unknown>,
  ): Record<string, unknown> {
    return this.sanitizeValue(value, 0) as Record<string, unknown>;
  }

  private sanitizeValue(value: unknown, depth: number): unknown {
    if (depth > 4 || value === null || typeof value !== 'object') {
      return typeof value === 'string' ? value.slice(0, 1000) : value;
    }

    if (Array.isArray(value)) {
      return value
        .slice(0, 50)
        .map((item) => this.sanitizeValue(item, depth + 1));
    }

    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([key]) => !SENSITIVE_KEYS.has(key.toLowerCase()))
        .slice(0, 50)
        .map(([key, item]) => [key, this.sanitizeValue(item, depth + 1)]),
    );
  }
}
