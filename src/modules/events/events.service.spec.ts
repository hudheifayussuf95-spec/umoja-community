import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { EventEmitter2 } from '@nestjs/event-emitter';
import type { Model } from 'mongoose';
import type { CommunitiesService } from '../../core/communities/communities.service';
import { EVENT_ATTENDED } from './event-attended.event';
import type { CommunityEvent } from './event.schema';
import { EventsService } from './events.service';

const FUTURE_ISO = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const PAST_ISO = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

describe('EventsService', () => {
  let service: EventsService;
  let model: {
    find: jest.Mock;
    findById: jest.Mock;
    create: jest.Mock;
    findOneAndUpdate: jest.Mock;
    findByIdAndUpdate: jest.Mock;
    deleteOne: jest.Mock;
  };
  let communities: {
    findOne: jest.Mock;
    isMember: jest.Mock;
  };
  let events: { emit: jest.Mock };

  beforeEach(() => {
    model = {
      find: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      findOneAndUpdate: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      deleteOne: jest.fn(),
    };
    communities = {
      findOne: jest.fn().mockResolvedValue({ _id: '507f1f77bcf86cd799439011' }),
      isMember: jest.fn(),
    };
    events = { emit: jest.fn() };
    service = new EventsService(
      model as unknown as Model<CommunityEvent>,
      communities as unknown as CommunitiesService,
      events as unknown as EventEmitter2,
    );
  });

  it('rejects invalid communityId filter on findAll', () => {
    expect(() => service.findAll('not-an-id')).toThrow(BadRequestException);
  });

  it('filters findAll by valid communityId and sorts by startsAt', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    const sort = jest.fn().mockReturnValue({ exec });
    model.find.mockReturnValue({ sort });

    await service.findAll('507f1f77bcf86cd799439011');
    expect(model.find).toHaveBeenCalledWith({ community: '507f1f77bcf86cd799439011' });
    expect(sort).toHaveBeenCalledWith({ startsAt: 1 });
  });

  it('rejects events scheduled in the past', async () => {
    await expect(
      service.create(
        { communityId: '507f1f77bcf86cd799439011', title: 'Old Event', startsAt: PAST_ISO },
        'u2',
      ),
    ).rejects.toThrow(BadRequestException);
    expect(communities.findOne).not.toHaveBeenCalled();
  });

  it('prevents non-members from creating a community event', async () => {
    communities.isMember.mockResolvedValue(false);

    await expect(
      service.create(
        { communityId: '507f1f77bcf86cd799439011', title: 'Cleanup Day', startsAt: FUTURE_ISO },
        'u2',
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('allows community members to create a future event with capacity', async () => {
    communities.isMember.mockResolvedValue(true);
    const created = { _id: 'e1', title: 'Cleanup Day', maxAttendees: 25 };
    model.create.mockResolvedValue(created);

    const result = await service.create(
      {
        communityId: '507f1f77bcf86cd799439011',
        title: 'Cleanup Day',
        startsAt: FUTURE_ISO,
        location: 'Main Park',
        maxAttendees: 25,
      },
      'u2',
    );

    expect(result).toBe(created);
    expect(model.create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Cleanup Day',
        location: 'Main Park',
        maxAttendees: 25,
        community: '507f1f77bcf86cd799439011',
        createdBy: 'u2',
      }),
    );
  });

  it('returns event unchanged without re-emitting when user already attends', async () => {
    const existing = { _id: 'e1', title: 'Cleanup Day', createdBy: 'u1', attendees: ['u2'] };
    model.findById.mockResolvedValue(existing);

    const result = await service.attend('e1', 'u2');
    expect(result).toBe(existing);
    expect(model.findOneAndUpdate).not.toHaveBeenCalled();
    expect(events.emit).not.toHaveBeenCalled();
  });

  it('throws ConflictException when event has reached maxAttendees', async () => {
    model.findById.mockResolvedValue({
      _id: 'e1',
      title: 'Cleanup Day',
      createdBy: 'u1',
      maxAttendees: 1,
      attendees: ['u3'],
    });
    model.findOneAndUpdate.mockResolvedValue(null);

    await expect(service.attend('e1', 'u2')).rejects.toThrow(ConflictException);
    expect(events.emit).not.toHaveBeenCalled();
  });

  it('adds attendee atomically and emits EVENT_ATTENDED', async () => {
    model.findById.mockResolvedValue({
      _id: 'e1',
      title: 'Cleanup Day',
      createdBy: 'u1',
      maxAttendees: 10,
      attendees: [],
    });
    const updated = { _id: 'e1', title: 'Cleanup Day', createdBy: 'u1', attendees: ['u2'] };
    model.findOneAndUpdate.mockResolvedValue(updated);

    await expect(service.attend('e1', 'u2')).resolves.toBe(updated);
    expect(events.emit).toHaveBeenCalledWith(EVENT_ATTENDED, {
      eventId: 'e1',
      eventTitle: 'Cleanup Day',
      attendeeId: 'u2',
      organizerId: 'u1',
    });
  });

  it('removes user from attendees on cancelAttendance and throws 404 when missing', async () => {
    const updated = { _id: 'e1', attendees: [] };
    model.findByIdAndUpdate.mockResolvedValueOnce(updated).mockResolvedValueOnce(null);

    await expect(service.cancelAttendance('e1', 'u2')).resolves.toBe(updated);
    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      'e1',
      { $pull: { attendees: 'u2' } },
      { new: true },
    );
    await expect(service.cancelAttendance('e-missing', 'u2')).rejects.toThrow(NotFoundException);
  });

  it('prevents non-creators from deleting an event and allows creator', async () => {
    model.findById.mockResolvedValue({ _id: 'e1', createdBy: 'u1' });

    await expect(service.remove('e1', 'u2')).rejects.toThrow(ForbiddenException);
    expect(model.deleteOne).not.toHaveBeenCalled();

    model.deleteOne.mockResolvedValue({ deletedCount: 1 });
    await expect(service.remove('e1', 'u1')).resolves.toEqual({ deleted: true, id: 'e1' });
    expect(model.deleteOne).toHaveBeenCalledWith({ _id: 'e1' });
  });
});
