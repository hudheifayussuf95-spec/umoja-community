import { EVENT_ATTENDED } from '../../modules/events/event-attended.event';
import { EventAttendedListener } from './event-attended.listener';
import type { NotificationsService } from './notifications.service';

describe('EventAttendedListener', () => {
  it('notifies the organizer when another user attends', async () => {
    const notifications = { notify: jest.fn().mockResolvedValue(undefined) };
    const listener = new EventAttendedListener(notifications as unknown as NotificationsService);

    await listener.handle({
      eventId: 'e1',
      eventTitle: 'Cleanup Day',
      attendeeId: 'u2',
      organizerId: 'u1',
    });

    expect(notifications.notify).toHaveBeenCalledWith(
      'u1',
      EVENT_ATTENDED,
      'Someone is attending Cleanup Day',
      '/events/e1',
    );
  });

  it('does not notify when the organizer RSVPs to their own event', async () => {
    const notifications = { notify: jest.fn().mockResolvedValue(undefined) };
    const listener = new EventAttendedListener(notifications as unknown as NotificationsService);

    await listener.handle({
      eventId: 'e1',
      eventTitle: 'Cleanup Day',
      attendeeId: 'u1',
      organizerId: 'u1',
    });

    expect(notifications.notify).not.toHaveBeenCalled();
  });
});
