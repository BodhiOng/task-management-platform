import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request as ExpressRequest } from 'express';
import { Roles } from './decorators/roles.decorator.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import type { AuthenticatedUser } from './types/authenticated-user.js';
import { UserRole } from '../database/entities/user.entity.js';
import { EventsService } from '../events/events.service.js';
import { TrackedEventName } from '../events/event-name.js';

type AuthenticatedRequest = ExpressRequest & { user: AuthenticatedUser };

@Controller('auth')
@ApiTags('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly eventsService: EventsService,
  ) {}

  @Post('register')
  async register(@Body() dto: RegisterDto, @Request() request: ExpressRequest) {
    const result = await this.authService.register(dto);
    await this.eventsService.record({
      name: TrackedEventName.REGISTERED,
      userId: result.user.id,
      sessionId: this.getSessionId(request),
      route: request.url,
      metadata: { authMethod: 'password' },
    });
    return result;
  }

  @Post('login')
  async login(@Body() dto: LoginDto, @Request() request: ExpressRequest) {
    const result = await this.authService.login(dto);
    await this.eventsService.record({
      name: TrackedEventName.LOGGED_IN,
      userId: result.user.id,
      sessionId: this.getSessionId(request),
      route: request.url,
      metadata: { authMethod: 'password' },
    });
    return result;
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  me(@Request() request: AuthenticatedRequest) {
    return {
      user: {
        id: request.user.sub,
        email: request.user.email,
        role: request.user.role,
      },
    };
  }

  @Get('admin-check')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  adminCheck(@Request() request: AuthenticatedRequest) {
    return {
      message: 'Admin access granted',
      user: request.user,
    };
  }

  @Get('users')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  listUsers() {
    return this.authService.listUsers();
  }

  private getSessionId(request: ExpressRequest) {
    const sessionId = request.headers['x-session-id'];
    return Array.isArray(sessionId) ? sessionId[0] : sessionId;
  }
}
