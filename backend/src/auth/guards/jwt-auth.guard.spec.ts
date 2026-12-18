import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard.js';

describe('JwtAuthGuard', () => {
  it('attaches a verified user to the request', async () => {
    const request: { headers: { authorization: string }; user?: unknown } = {
      headers: { authorization: 'Bearer valid-token' },
    };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;
    const jwtService = {
      verifyAsync: vi.fn().mockResolvedValue({ sub: 'user-1', role: 'user' }),
    };

    await expect(new JwtAuthGuard(jwtService as never).canActivate(context)).resolves.toBe(true);
    expect(request.user).toEqual({ sub: 'user-1', role: 'user' });
  });

  it('rejects requests without a bearer token', async () => {
    const context = {
      switchToHttp: () => ({ getRequest: () => ({ headers: {} }) }),
    } as ExecutionContext;

    await expect(
      new JwtAuthGuard({ verifyAsync: vi.fn() } as never).canActivate(context),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
