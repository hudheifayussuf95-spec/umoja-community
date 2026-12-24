export const EVENT_ATTENDED = 'event.attended';

export interface EventAttended {
  eventId: string;
  eventTitle: string;
  attendeeId: string;
  organizerId: string;
}
