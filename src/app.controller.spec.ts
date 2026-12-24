import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  it('returns service health status from root and health endpoints', () => {
    const expected = { status: 'ok', service: 'umoja-community' };
    expect(appController.getRoot()).toEqual(expected);
    expect(appController.getHealth()).toEqual(expected);
  });
});
