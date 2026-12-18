import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Comment } from './comment.entity.js';
import type { Event } from './event.entity.js';
import type { Task } from './task.entity.js';

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, length: 255 })
  email!: string;

  @Column({ name: 'password_hash', length: 255, select: false })
  passwordHash!: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role!: UserRole;

  @OneToMany('Task', (task: Task) => task.creator)
  createdTasks!: Task[];

  @OneToMany('Task', (task: Task) => task.assignee)
  assignedTasks!: Task[];

  @OneToMany('Comment', (comment: Comment) => comment.author)
  comments!: Comment[];

  @OneToMany('Event', (event: Event) => event.user)
  events!: Event[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
