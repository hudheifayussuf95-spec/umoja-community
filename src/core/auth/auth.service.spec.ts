import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash } from 'crypto';
import type { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;
  let usersMock: {
    create: jest.Mock;
    findOne: jest.Mock;
    findByEmailWithSecrets: jest.Mock;
    findByIdWithSecrets: jest.Mock;
    setRefreshTokenHash: jest.Mock;
  };

  beforeEach(() => {
    jwtService = new JwtService({});
    usersMock = {
      create: jest.fn(),
      findOne: jest.fn(),
      findByEmailWithSecrets: jest.fn(),
      findByIdWithSecrets: jest.fn(),
      setRefreshTokenHash: jest.fn().mockResolvedValue(undefined),
    };
    service = new AuthService(usersMock as unknown as UsersService, jwtService);
  });

  it('registers a new user, hashes password, and issues tokens', async () => {
    const createdUser = { id: 'u1', email: 'amina@example.com', displayName: 'Amina', role: 'member' };
    usersMock.create.mockResolvedValue(createdUser);

    const result = await service.register({
      email: 'amina@example.com',
      displayName: 'Amina',
      password: 'password123',
    });

    expect(result.user).toBe(createdUser);
    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();

    const createArg = usersMock.create.mock.calls[0][0] as { passwordHash: string };
    expect(createArg.passwordHash).not.toBe('password123');
    expect(await bcrypt.compare('password123', createArg.passwordHash)).toBe(true);
    expect(usersMock.setRefreshTokenHash).toHaveBeenCalledWith('u1', sha256(result.refreshToken));
  });

  it('rejects login with invalid credentials', async () => {
    usersMock.findByEmailWithSecrets.mockResolvedValue(null);

    await expect(
      service.login({ email: 'missing@example.com', password: 'wrong' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rotates refresh token on valid refresh and revokes session on reuse', async () => {
    const user = { id: 'u1', email: 'amina@example.com', displayName: 'Amina', role: 'member' };
    usersMock.create.mockResolvedValue(user);
    usersMock.findOne.mockResolvedValue(user);

    const initial = await service.register({
      email: 'amina@example.com',
      displayName: 'Amina',
      password: 'password123',
    });

    // Valid refresh rotates token
    usersMock.findByIdWithSecrets.mockResolvedValue({
      id: 'u1',
      role: 'member',
      refreshTokenHash: sha256(initial.refreshToken),
    });
    const rotated = await service.refresh(initial.refreshToken);
    expect(rotated.refreshToken).not.toBe(initial.refreshToken);

    // Reusing the old token triggers revocation
    usersMock.findByIdWithSecrets.mockResolvedValue({
      id: 'u1',
      role: 'member',
      refreshTokenHash: sha256(rotated.refreshToken),
    });
    await expect(service.refresh(initial.refreshToken)).rejects.toThrow(UnauthorizedException);
    expect(usersMock.setRefreshTokenHash).toHaveBeenLastCalledWith('u1', null);
  });

  it('clears refresh token hash on logout', async () => {
    const user = { id: 'u1', email: 'amina@example.com', displayName: 'Amina', role: 'member' };
    usersMock.create.mockResolvedValue(user);

    const { refreshToken } = await service.register({
      email: 'amina@example.com',
      displayName: 'Amina',
      password: 'password123',
    });

    await service.logout(refreshToken);
    expect(usersMock.setRefreshTokenHash).toHaveBeenLastCalledWith('u1', null);
  });
});
