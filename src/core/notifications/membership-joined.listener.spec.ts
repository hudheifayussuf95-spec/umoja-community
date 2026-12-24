import { MEMBERSHIP_JOINED } from '../communities/membership-joined.event';
import { MembershipJoinedListener } from './membership-joined.listener';
import type { NotificationsService } from './notifications.service';

describe('MembershipJoinedListener', () => {
  it('notifies the joining member and every community admin', async () => {
    const notifications = { notify: jest.fn().mockResolvedValue(undefined) };
    const listener = new MembershipJoinedListener(
      notifications as unknown as NotificationsService,
    );

    await listener.handle({
      userId: 'u2',
      communityId: 'c1',
      communityName: 'Kilimani',
      adminIds: ['u1', 'u3'],
    });

    expect(notifications.notify).toHaveBeenCalledTimes(3);
    expect(notifications.notify).toHaveBeenNthCalledWith(
      1,
      'u2',
      MEMBERSHIP_JOINED,
      'You joined Kilimani',
      '/communities/c1',
    );
    expect(notifications.notify).toHaveBeenNthCalledWith(
      2,
      'u1',
      MEMBERSHIP_JOINED,
      'A new member joined Kilimani',
      '/communities/c1',
    );
    expect(notifications.notify).toHaveBeenNthCalledWith(
      3,
      'u3',
      MEMBERSHIP_JOINED,
      'A new member joined Kilimani',
      '/communities/c1',
    );
  });
});
