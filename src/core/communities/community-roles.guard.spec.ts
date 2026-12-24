import {
  BadRequestException,
  type ExecutionContext,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { Model } from 'mongoose';
import { CommunityRolesGuard } from './community-roles.guard';
import type { Community } from './schemas/community.schema';
import type { Membership } from './schemas/membership.schema';

const makeContext = (communityId: string, userId = 'u1'): ExecutionContext =>
  ({
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ params: { id: communityId }, user: { userId } }),
    }),
  }) as unknown as ExecutionContext;

describe('CommunityRolesGuard', () => {
  let guard: CommunityRolesGuard;
  let reflector: { getAllAndOverride: jest.Mock };
  let communityModel: { exists: jest.Mock };
  let membershipModel: { findOne: jest.Mock };

  beforeEach(() => {
    reflector = { getAllAndOverride: jest.fn() };
    communityModel = { exists: jest.fn() };
    membershipModel = { findOne: jest.fn() };
    guard = new CommunityRolesGuard(
      reflector as unknown as Reflector,
      communityModel as unknown as Model<Community>,
      membershipModel as unknown as Model<Membership>,
    );
  });

  it('allows access when no community roles are required', async () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    await expect(guard.canActivate(makeContext('anything'))).resolves.toBe(true);
  });

  it('rejects invalid community ObjectId with BadRequestException', async () => {
    reflector.getAllAndOverride.mockReturnValue(['admin']);
    await expect(guard.canActivate(makeContext('bad-id'))).rejects.toThrow(BadRequestException);
  });

  it('rejects missing community with NotFoundException', async () => {
    reflector.getAllAndOverride.mockReturnValue(['admin']);
    communityModel.exists.mockResolvedValue(null);
    await expect(guard.canActivate(makeContext('507f1f77bcf86cd799439011'))).rejects.toThrow(
      NotFoundException,
    );
  });

  it('rejects non-admin member with ForbiddenException', async () => {
    reflector.getAllAndOverride.mockReturnValue(['admin']);
    communityModel.exists.mockResolvedValue({ _id: '507f1f77bcf86cd799439011' });
    membershipModel.findOne.mockResolvedValue({ role: 'member' });

    await expect(guard.canActivate(makeContext('507f1f77bcf86cd799439011'))).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('allows community admin', async () => {
    reflector.getAllAndOverride.mockReturnValue(['admin']);
    communityModel.exists.mockResolvedValue({ _id: '507f1f77bcf86cd799439011' });
    membershipModel.findOne.mockResolvedValue({ role: 'admin' });

    await expect(guard.canActivate(makeContext('507f1f77bcf86cd799439011'))).resolves.toBe(true);
  });
});
