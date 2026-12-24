import { NotFoundException } from '@nestjs/common';
import type { Model } from 'mongoose';
import type { Notification } from './notification.schema';
import { NotificationsService } from './notifications.service';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let model: {
    create: jest.Mock;
    find: jest.Mock;
    findOneAndUpdate: jest.Mock;
  };

  beforeEach(() => {
    model = {
      create: jest.fn(),
      find: jest.fn(),
      findOneAndUpdate: jest.fn(),
    };
    service = new NotificationsService(model as unknown as Model<Notification>);
  });

  it('creates a notification with default empty link', async () => {
    model.create.mockResolvedValue({ _id: 'n1' });
    await service.notify('u1', 'membership.joined', 'Welcome!');
    expect(model.create).toHaveBeenCalledWith({
      user: 'u1',
      type: 'membership.joined',
      message: 'Welcome!',
      link: '',
    });
  });

  it('scopes markRead to both notification id and userId', async () => {
    const updated = { _id: 'n1', read: true };
    model.findOneAndUpdate.mockResolvedValue(updated);

    await expect(service.markRead('n1', 'u1')).resolves.toBe(updated);
    expect(model.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: 'n1', user: 'u1' },
      { $set: { read: true } },
      { new: true },
    );
  });

  it('throws NotFoundException when notification does not belong to user', async () => {
    model.findOneAndUpdate.mockResolvedValue(null);
    await expect(service.markRead('n1', 'other-user')).rejects.toThrow(NotFoundException);
  });
});
