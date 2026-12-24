import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { MEMBERSHIP_JOINED, type MembershipJoined } from '../communities/membership-joined.event';
import { NotificationsService } from './notifications.service';

@Injectable()
export class MembershipJoinedListener {
  constructor(private notifications: NotificationsService) {}

  @OnEvent(MEMBERSHIP_JOINED)
  async handle(event: MembershipJoined) {
    const link = `/communities/${event.communityId}`;
    await this.notifications.notify(event.userId, MEMBERSHIP_JOINED, `You joined ${event.communityName}`, link);
    for (const adminId of event.adminIds) {
      await this.notifications.notify(
        adminId,
        MEMBERSHIP_JOINED,
        `A new member joined ${event.communityName}`,
        link,
      );
    }
  }
}
