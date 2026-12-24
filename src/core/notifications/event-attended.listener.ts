import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EVENT_ATTENDED, type EventAttended } from '../../modules/events/event-attended.event';
import { NotificationsService } from './notifications.service';

@Injectable()
export class EventAttendedListener {
  constructor(private notifications: NotificationsService) {}

  @OnEvent(EVENT_ATTENDED)
  async handle(event: EventAttended) {
    if (event.organizerId === event.attendeeId) return;
    await this.notifications.notify(
      event.organizerId,
      EVENT_ATTENDED,
      `Someone is attending ${event.eventTitle}`,
      `/events/${event.eventId}`,
    );
  }
}
