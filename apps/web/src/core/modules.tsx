import type { ReactNode } from 'react';

export interface PlatformModule {
  id: string;
  label: string;
  path: string;
  flag: string;
  element: ReactNode;
}

export const allModules: PlatformModule[] = [];

const enabledFlags = (import.meta.env.VITE_FEATURE_FLAGS ?? '')
  .split(',')
  .map((f: string) => f.trim())
  .filter(Boolean);

export function filterEnabledModules(
  modules: PlatformModule[],
  flags: string[],
): PlatformModule[] {
  return modules.filter((m) => flags.includes(m.flag));
}

export const enabledModules = filterEnabledModules(allModules, enabledFlags);
