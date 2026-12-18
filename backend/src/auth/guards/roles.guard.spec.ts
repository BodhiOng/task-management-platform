import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { RolesGuard } from './roles.guard.js';
import { UserRole } from '../../database/entities/user.entity.js';

describe('RolesGuard', () => {
  function contextWithUser(user: unknown) {
    return {
      getHandler: () => 'handler',
      getClass: () => 'class',
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    } as unknown as ExecutionContext;
  }

  it('allows an admin to access an admin route', () => {
    const reflector = { getAllAndOverride: vi.fn().mockReturnValue([UserRole.ADMIN]) };
    const guard = new RolesGuard(reflector as never);

    expect(guard.canActivate(contextWithUser({ role: UserRole.ADMIN }))).toBe(true);
  });

  it('rejects a normal user from an admin route', () => {
    const reflector = { getAllAndOverride: vi.fn().mockReturnValue([UserRole.ADMIN]) };
    const guard = new RolesGuard(reflector as never);

    expect(() => guard.canActivate(contextWithUser({ role: UserRole.USER }))).toThrow(
      ForbiddenException,
    );
  });
});
