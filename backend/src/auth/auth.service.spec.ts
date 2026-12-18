import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service.js';
import { UserRole } from '../database/entities/user.entity.js';

describe('AuthService', () => {
  const users = {
    findOne: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    createQueryBuilder: vi.fn(),
  };
  const jwtService = { signAsync: vi.fn() };
  let service: AuthService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AuthService(users as never, jwtService as never);
    jwtService.signAsync.mockResolvedValue('jwt-token');
  });

  it('registers a user with a hashed password and user role', async () => {
    users.findOne.mockResolvedValue(null);
    users.create.mockImplementation((input) => ({ id: 'user-1', ...input }));
    users.save.mockImplementation(async (user) => user);

    const result = await service.register({
      email: ' Person@Example.com ',
      password: 'Password123!',
    });

    expect(users.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'person@example.com',
        role: UserRole.USER,
      }),
    );
    const createdUser = users.create.mock.calls[0][0];
    expect(createdUser.passwordHash).not.toBe('Password123!');
    await expect(bcrypt.compare('Password123!', createdUser.passwordHash)).resolves.toBe(true);
    expect(result).toEqual({
      accessToken: 'jwt-token',
      user: { id: 'user-1', email: 'person@example.com', role: UserRole.USER },
    });
  });

  it('logs in with valid credentials', async () => {
    const passwordHash = await bcrypt.hash('Password123!', 4);
    const queryBuilder = {
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue({
        id: 'user-1',
        email: 'person@example.com',
        passwordHash,
        role: UserRole.USER,
      }),
    };
    users.createQueryBuilder.mockReturnValue(queryBuilder);

    await expect(
      service.login({ email: 'person@example.com', password: 'Password123!' }),
    ).resolves.toMatchObject({ accessToken: 'jwt-token' });
    expect(queryBuilder.where).toHaveBeenCalledWith('user.email = :email', {
      email: 'person@example.com',
    });
  });

  it('rejects invalid credentials', async () => {
    const queryBuilder = {
      addSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue(null),
    };
    users.createQueryBuilder.mockReturnValue(queryBuilder);

    await expect(
      service.login({ email: 'missing@example.com', password: 'Password123!' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
