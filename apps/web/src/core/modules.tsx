import type { ReactNode } from "react";

export interface PlatformModule {
  id: string;
  label: string;
  path: string;
  element: ReactNode;
}

// Modules add themselves here from Week 6, e.g.
// import { eventsModule } from "../modules/events";
const allModules: PlatformModule[] = [];

const flags = (import.meta.env.VITE_ENABLED_MODULES ?? "")
  .split(",")
  .map((s: string) => s.trim())
  .filter(Boolean);

export const enabledModules = allModules.filter((m) => flags.includes(m.id));
