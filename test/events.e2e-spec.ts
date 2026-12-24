import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { startE2eDatabase, type E2eDatabase } from './e2e-db';

const FUTURE_ISO = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const PAST_ISO = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

describe('Events module risky rules (e2e)', () => {
  let db: E2eDatabase;
  let app: INestApplication<App>;

  let organizerToken: string;
  let memberToken: string;
  let outsiderToken: string;
  let communityId: string;
  let eventId: string;

  async function registerUser(displayName: string, email: string) {
    const res = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ displayName, email, password: 'Password123!' })
      .expect(201);
    return res.body as { accessToken: string; user: { _id: string } };
  }

  beforeAll(async () => {
    db = await startE2eDatabase('umoja_e2e_events');
    process.env.MONGODB_URI = db.uri;
    process.env.ENABLED_MODULES = 'events';

    const { AppModule } = await import('../src/app.module');
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.use(cookieParser());
    await app.init();

    const organizer = await registerUser('Amina', 'amina@umoja.test');
    const member = await registerUser('Brian', 'brian@umoja.test');
    const outsider = await registerUser('Carol', 'carol@umoja.test');

    organizerToken = organizer.accessToken;
    memberToken = member.accessToken;
    outsiderToken = outsider.accessToken;

    const communityRes = await request(app.getHttpServer())
      .post('/api/communities')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ name: 'Kilimani Residents', description: 'Local estate group', type: 'estate' })
      .expect(201);
    communityId = communityRes.body._id;

    await request(app.getHttpServer())
      .post(`/api/communities/${communityId}/members`)
      .set('Authorization', `Bearer ${memberToken}`)
      .expect(201);
  });

  afterAll(async () => {
    if (app) await app.close();
    if (db) await db.stop();
  });

  it('allows public reads and blocks unauthenticated writes with 401', async () => {
    await request(app.getHttpServer()).get('/api/events').expect(200).expect([]);

    await request(app.getHttpServer())
      .post('/api/events')
      .send({ communityId, title: 'Unauthorized Event', startsAt: FUTURE_ISO })
      .expect(401);
  });

  it('rejects event creation by a non-member with 403', async () => {
    await request(app.getHttpServer())
      .post('/api/events')
      .set('Authorization', `Bearer ${outsiderToken}`)
      .send({ communityId, title: 'Outsider Event', startsAt: FUTURE_ISO })
      .expect(403);
  });

  it('rejects past start dates and malformed inputs with 400', async () => {
    await request(app.getHttpServer())
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ communityId, title: 'Past Event', startsAt: PAST_ISO })
      .expect(400);

    await request(app.getHttpServer())
      .get('/api/events/not-a-valid-id')
      .expect(400);
  });

  it('allows a community member to create a capped event and filter by communityId', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        communityId,
        title: 'Saturday Park Cleanup',
        description: 'Bring gloves and reusable bags',
        location: 'Central Park',
        startsAt: FUTURE_ISO,
        maxAttendees: 1,
      })
      .expect(201);

    eventId = res.body._id;
    expect(res.body.title).toBe('Saturday Park Cleanup');
    expect(res.body.maxAttendees).toBe(1);

    const listRes = await request(app.getHttpServer())
      .get(`/api/events?communityId=${communityId}`)
      .expect(200);
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0]._id).toBe(eventId);
  });

  it('enforces idempotent RSVP, capacity limit (409), organizer notification, and seat release on cancel', async () => {
    // First user RSVPs and fills the 1-seat capacity
    const firstAttend = await request(app.getHttpServer())
      .post(`/api/events/${eventId}/attendees`)
      .set('Authorization', `Bearer ${memberToken}`)
      .expect(201);
    expect(firstAttend.body.attendees).toHaveLength(1);

    // Repeating RSVP by the same user is idempotent (still 1 attendee, does not 409)
    const repeatAttend = await request(app.getHttpServer())
      .post(`/api/events/${eventId}/attendees`)
      .set('Authorization', `Bearer ${memberToken}`)
      .expect(201);
    expect(repeatAttend.body.attendees).toHaveLength(1);

    // Organizer receives a notification from the async event.attended catalogue event
    let foundNotif = false;
    for (let attempt = 0; attempt < 10 && !foundNotif; attempt++) {
      const notifRes = await request(app.getHttpServer())
        .get('/api/notifications')
        .set('Authorization', `Bearer ${organizerToken}`)
        .expect(200);
      foundNotif = notifRes.body.some(
        (n: { type: string; link: string }) =>
          n.type === 'event.attended' && n.link === `/events/${eventId}`,
      );
      if (!foundNotif) await new Promise((resolve) => setTimeout(resolve, 50));
    }
    expect(foundNotif).toBe(true);

    // A second user is blocked with 409 Conflict because maxAttendees=1 is full
    await request(app.getHttpServer())
      .post(`/api/events/${eventId}/attendees`)
      .set('Authorization', `Bearer ${outsiderToken}`)
      .expect(409);

    // First user cancels RSVP, freeing the seat
    const cancelled = await request(app.getHttpServer())
      .delete(`/api/events/${eventId}/attendees`)
      .set('Authorization', `Bearer ${memberToken}`)
      .expect(200);
    expect(cancelled.body.attendees).toHaveLength(0);

    // Second user can now RSVP into the freed seat
    const secondAttend = await request(app.getHttpServer())
      .post(`/api/events/${eventId}/attendees`)
      .set('Authorization', `Bearer ${outsiderToken}`)
      .expect(201);
    expect(secondAttend.body.attendees).toHaveLength(1);
  });

  it('restricts event deletion to the creator (403 for others, 200 for creator)', async () => {
    await request(app.getHttpServer())
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${memberToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .expect(200)
      .expect({ deleted: true, id: eventId });

    await request(app.getHttpServer()).get(`/api/events/${eventId}`).expect(404);
  });
});
