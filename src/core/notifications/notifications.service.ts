import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification } from './notification.schema';

@Injectable()
export class NotificationsService {
  constructor(@InjectModel(Notification.name) private model: Model<Notification>) {}

  notify(userId: string, type: string, message: string, link = '') {
    return this.model.create({ user: userId, type, message, link });
  }

  list(userId: string) {
    return this.model.find({ user: userId }).sort({ createdAt: -1 }).limit(20).exec();
  }

  // Filtering by user stops people from changing each other's notifications
  async markRead(id: string, userId: string) {
    const found = await this.model.findOneAndUpdate(
      { _id: id, user: userId },
      { $set: { read: true } },
      { new: true },
    );
    if (!found) throw new NotFoundException('Notification not found');
    return found;
  }
}
