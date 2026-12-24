import { EventsModule } from './events/events.module';
import { eventsManifest } from './events/events.manifest';
import { isEnabled } from './module-manifest';

const allModules = [{ manifest: eventsManifest, module: EventsModule }];

export const enabledModules = (flags?: string) =>
  allModules.filter((m) => isEnabled(m.manifest.id, flags)).map((m) => m.module);
