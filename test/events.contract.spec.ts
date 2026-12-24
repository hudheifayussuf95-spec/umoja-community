import { PATH_METADATA } from '@nestjs/common/constants';
import { enabledModules } from '../src/modules';
import { EventsController } from '../src/modules/events/events.controller';
import { eventsManifest } from '../src/modules/events/events.manifest';
import { EventsModule } from '../src/modules/events/events.module';
import { IS_PUBLIC_KEY } from '../src/core/auth/public.decorator';

const isPublic = (method: 'findAll' | 'findOne' | 'create' | 'attend') =>
  Reflect.getMetadata(IS_PUBLIC_KEY, EventsController.prototype[method]) === true;

describe('Events module contract', () => {
  it('has a complete manifest', () => {
    expect(eventsManifest.id).toBe('events');
    expect(eventsManifest.name).toBeTruthy();
    expect(eventsManifest.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('serves its routes under its manifest id', () => {
    expect(Reflect.getMetadata(PATH_METADATA, EventsController)).toBe(eventsManifest.id);
  });

  it('is loaded only when its flag is on', () => {
    expect(enabledModules('')).not.toContain(EventsModule);
    expect(enabledModules('events')).toContain(EventsModule);
  });

  it('lets anyone read but requires sign-in to write', () => {
    expect(isPublic('findAll')).toBe(true);
    expect(isPublic('findOne')).toBe(true);
    expect(isPublic('create')).toBe(false);
    expect(isPublic('attend')).toBe(false);
  });
});
