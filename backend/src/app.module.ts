import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { env } from './config/env.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { EventsModule } from './events/events.module.js';
import { TasksModule } from './tasks/tasks.module.js';
import { Comment } from './database/entities/comment.entity.js';
import { Event } from './database/entities/event.entity.js';
import { Task } from './database/entities/task.entity.js';
import { User } from './database/entities/user.entity.js';

@Module({
  imports: [
    AuthModule,
    EventsModule,
    TasksModule,
    TypeOrmModule.forRoot({
      type: 'postgres',
      url:
        env.databaseUrl ??
        'postgresql://task_user:task_password@localhost:5433/task_management',
      entities: [User, Task, Comment, Event],
      synchronize: false,
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
