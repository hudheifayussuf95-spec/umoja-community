export interface CommunityEvent {
  _id: string;
  community: string;
  title: string;
  description: string;
  location: string;
  startsAt: string;
  attendees: string[];
}
