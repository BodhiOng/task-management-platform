import { UserRole } from '../../database/entities/user.entity.js';

export interface AuthenticatedUser {
  sub: string;
  email: string;
  role: UserRole;
}
