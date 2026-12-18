import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request as ExpressRequest } from 'express';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.js';
import { UserRole } from '../database/entities/user.entity.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { EventQueryDto } from './dto/event-query.dto.js';
import { EventsService } from './events.service.js';

type AuthenticatedRequest = ExpressRequest & { user: AuthenticatedUser };

@ApiTags('events')
@ApiBearerAuth()
@Controller('events')
@UseGuards(JwtAuthGuard)
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  async create(
    @Body() dto: CreateEventDto,
    @Request() request: AuthenticatedRequest,
  ) {
    await this.eventsService.record({
      ...dto,
      userId: request.user.sub,
      sessionId: this.getSessionId(request),
      route: request.headers.referer ?? request.url,
    });
    return { accepted: true };
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  list(@Query() query: EventQueryDto) {
    return this.eventsService.list(query);
  }

  private getSessionId(request: AuthenticatedRequest) {
    const sessionId = request.headers['x-session-id'];
    return Array.isArray(sessionId) ? sessionId[0] : sessionId;
  }
}
