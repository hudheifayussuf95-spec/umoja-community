export const MEMBERSHIP_JOINED = 'membership.joined';

export interface MembershipJoined {
  userId: string;
  communityId: string;
  communityName: string;
  adminIds: string[];
}
