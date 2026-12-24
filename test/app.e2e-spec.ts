import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { startE2eDatabase, type E2eDatabase } from './e2e-db';

describe('AppController (e2e)', () => {
  let db: E2eDatabase;
  let app: INestApplication<App>;

  beforeAll(async () => {
    db = await startE2eDatabase('umoja_e2e_app');
    process.env.MONGODB_URI = db.uri;
    process.env.ENABLED_MODULES = '';

    const { AppModule } = await import('../src/app.module');
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.use(cookieParser());
    await app.init();
  });

  afterAll(async () => {
    if (app) await app.close();
    if (db) await db.stop();
  });

  it('GET /api/health returns service status without auth', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect({ status: 'ok', service: 'umoja-community' });
  });
});
