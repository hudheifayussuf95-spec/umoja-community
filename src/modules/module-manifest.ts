// What every feature module must declare
export interface ModuleManifest {
  id: string; // also the API route and the frontend module id
  name: string;
  version: string;
}

// A module is on only if its id is listed in ENABLED_MODULES, e.g. "events"
export function isEnabled(id: string, flags = process.env.ENABLED_MODULES ?? ''): boolean {
  return flags.split(',').map((f) => f.trim()).includes(id);
}
