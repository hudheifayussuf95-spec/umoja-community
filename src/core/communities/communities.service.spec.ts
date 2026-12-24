import { ConflictException, NotFoundException } from '@nestjs/common';
import type { EventEmitter2 } from '@nestjs/event-emitter';
import type { Model } from 'mongoose';
import type { UsersService } from '../users/users.service';
import { CommunitiesService } from './communities.service';
import { MEMBERSHIP_JOINED } from './membership-joined.event';
import type { Community } from './schemas/community.schema';
import type { Membership } from './schemas/membership.schema';

describe('CommunitiesService', () => {
  let service: CommunitiesService;
  let communityModel: {
    find: jest.Mock;
    findById: jest.Mock;
    create: jest.Mock;
    findByIdAndUpdate: jest.Mock;
  };
  let membershipModel: {
    create: jest.Mock;
    find: jest.Mock;
    exists: jest.Mock;
  };
  let usersService: { findOne: jest.Mock };
  let events: { emit: jest.Mock };

  beforeEach(() => {
    communityModel = {
      find: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      findByIdAndUpdate: jest.fn(),
    };
    membershipModel = {
      create: jest.fn(),
      find: jest.fn(),
      exists: jest.fn(),
    };
    usersService = { findOne: jest.fn().mockResolvedValue({ _id: 'u1' }) };
    events = { emit: jest.fn() };

    service = new CommunitiesService(
      communityModel as unknown as Model<Community>,
      membershipModel as unknown as Model<Membership>,
      usersService as unknown as UsersService,
      events as unknown as EventEmitter2,
    );
  });

  it('escapes regex characters when searching communities by name', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    communityModel.find.mockReturnValue({ exec });

    await service.findAll('  Kilimani (West)  ');
    expect(communityModel.find).toHaveBeenCalledWith({
      name: { $regex: 'Kilimani \\(West\\)', $options: 'i' },
    });
  });

  it('throws NotFoundException when community does not exist', async () => {
    communityModel.findById.mockResolvedValue(null);
    await expect(service.findOne('c-missing')).rejects.toThrow(NotFoundException);
  });

  it('creates a community with a slug and assigns creator as admin', async () => {
    const created = { _id: 'c1', name: 'Kilimani Residents!', slug: 'kilimani-residents' };
    communityModel.create.mockResolvedValue(created);
    membershipModel.create.mockResolvedValue({ _id: 'm1' });

    const result = await service.create(
      { name: 'Kilimani Residents!', description: 'Neighborhood group', type: 'estate' },
      'u1',
    );

    expect(result).toBe(created);
    expect(communityModel.create).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'kilimani-residents', createdBy: 'u1' }),
    );
    expect(membershipModel.create).toHaveBeenCalledWith({
      user: 'u1',
      community: 'c1',
      role: 'admin',
    });
  });

  it('throws ConflictException when joining a community twice', async () => {
    communityModel.findById.mockResolvedValue({ _id: 'c1', name: 'Kilimani' });
    membershipModel.create.mockRejectedValue({ code: 11000 });

    await expect(service.join('c1', 'u2')).rejects.toThrow(ConflictException);
    expect(events.emit).not.toHaveBeenCalled();
  });

  it('emits MEMBERSHIP_JOINED event with adminIds when a member joins', async () => {
    communityModel.findById.mockResolvedValue({ _id: 'c1', name: 'Kilimani' });
    membershipModel.create.mockResolvedValue({ _id: 'm2', user: 'u2', community: 'c1', role: 'member' });
    membershipModel.find.mockResolvedValue([{ user: 'u1' }, { user: 'u2' }]);

    await service.join('c1', 'u2');

    expect(events.emit).toHaveBeenCalledWith(MEMBERSHIP_JOINED, {
      userId: 'u2',
      communityId: 'c1',
      communityName: 'Kilimani',
      adminIds: ['u1'],
    });
  });
});
