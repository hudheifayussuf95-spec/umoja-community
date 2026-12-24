import { ForbiddenException, NotFoundException } from '@nestjs/common';
import type { Model } from 'mongoose';
import type { CommunitiesService } from '../../core/communities/communities.service';
import type { CommunityEvent } from './event.schema';
import { EventsService } from './events.service';

describe('EventsService', () => {
  let service: EventsService;
  let model: {
    find: jest.Mock;
    findById: jest.Mock;
    create: jest.Mock;
    findByIdAndUpdate: jest.Mock;
  };
  let communities: {
    findOne: jest.Mock;
    isMember: jest.Mock;
  };

  beforeEach(() => {
    model = {
      find: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      findByIdAndUpdate: jest.fn(),
    };
    communities = {
      findOne: jest.fn().mockResolvedValue({ _id: 'c1' }),
      isMember: jest.fn(),
    };
    service = new EventsService(
      model as unknown as Model<CommunityEvent>,
      communities as unknown as CommunitiesService,
    );
  });

  it('prevents non-members from creating a community event', async () => {
    communities.isMember.mockResolvedValue(false);

    await expect(
      service.create(
        {
          communityId: 'c1',
          title: 'Cleanup Day',
          startsAt: '2026-12-30T09:00:00.000Z',
        },
        'u2',
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('allows community members to create an event', async () => {
    communities.isMember.mockResolvedValue(true);
    const created = { _id: 'e1', title: 'Cleanup Day' };
    model.create.mockResolvedValue(created);

    const result = await service.create(
      {
        communityId: 'c1',
        title: 'Cleanup Day',
        startsAt: '2026-12-30T09:00:00.000Z',
        location: 'Main Park',
      },
      'u2',
    );

    expect(result).toBe(created);
    expect(model.create).toHaveBeenCalledWith({
      title: 'Cleanup Day',
      startsAt: '2026-12-30T09:00:00.000Z',
      location: 'Main Park',
      community: 'c1',
      createdBy: 'u2',
    });
  });

  it('adds attendee idempotently with $addToSet and throws 404 for unknown event', async () => {
    const updated = { _id: 'e1', attendees: ['u2'] };
    model.findByIdAndUpdate.mockResolvedValueOnce(updated).mockResolvedValueOnce(null);

    await expect(service.attend('e1', 'u2')).resolves.toBe(updated);
    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'e1',
      { $addToSet: { attendees: 'u2' } },
      { new: true },
    );

    await expect(service.attend('e-missing', 'u2')).rejects.toThrow(NotFoundException);
  });
});
