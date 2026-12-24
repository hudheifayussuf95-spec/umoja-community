import { Route, Routes } from "react-router";
import type { PlatformModule } from "../../core/modules";
import { EventPage } from "./EventPage";
import { EventsPage } from "./EventsPage";

export const eventsModule: PlatformModule = {
  id: "events",
  label: "Events",
  path: "/events",
  element: (
    <Routes>
      <Route index element={<EventsPage />} />
      <Route path=":id" element={<EventPage />} />
    </Routes>
  ),
};
