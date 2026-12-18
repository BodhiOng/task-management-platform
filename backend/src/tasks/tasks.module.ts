import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comment } from '../database/entities/comment.entity.js';
import { Task } from '../database/entities/task.entity.js';
import { EventsModule } from '../events/events.module.js';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Task, Comment]), EventsModule],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}
