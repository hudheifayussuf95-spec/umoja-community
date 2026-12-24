import type { ReactNode } from "react";
import { eventsModule } from "../modules/events";

export interface PlatformModule {
  id: string;
  label: string;
  path: string;
  element: ReactNode;
}

const allModules: PlatformModule[] = [eventsModule];

const flags = (import.meta.env.VITE_ENABLED_MODULES ?? "")
  .split(",")
  .map((s: string) => s.trim())
  .filter(Boolean);

export const enabledModules = allModules.filter((m) => flags.includes(m.id));
