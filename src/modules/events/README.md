# Events Module (`events`)

## What This Module Does

The **Events** module lets community members organize upcoming community gatherings, set optional attendance capacity limits, filter events by community, RSVP idempotently, cancel RSVPs to free seats, and delete events they created. It plugs into the Umoja Community core via `eventsManifest` and is toggled independently using `ENABLED_MODULES=events` (backend) and `VITE_ENABLED_MODULES=events` (frontend).

- **Manifest:** `{ id: "events", name: "Events", version: "1.1.0" }`
- **Backend Path:** `/api/events`
- **Frontend Path:** `/events` (`apps/web/src/modules/events/`)

---

## REST API Table

| Method | Endpoint | Access | Request Body / Query | Success | Errors |
|--------|----------|--------|----------------------|---------|--------|
| `GET` | `/api/events` | Public | `?communityId=<ObjectId>` (optional) | `200` list sorted by `startsAt` | `400` invalid `communityId` |
| `GET` | `/api/events/:id` | Public | — | `200` event | `400` invalid ID, `404` not found |
| `POST` | `/api/events` | Community Member | `{ communityId, title, startsAt, description?, location?, maxAttendees? }` | `201` created event | `400` invalid DTO / past date, `401` unauthenticated, `403` non-member, `404` missing community |
| `POST` | `/api/events/:id/attendees` | Authenticated | — | `201` updated event | `400` invalid ID, `401` unauthenticated, `404` not found, `409` capacity reached |
| `DELETE` | `/api/events/:id/attendees` | Authenticated | — | `200` updated event | `400` invalid ID, `401` unauthenticated, `404` not found |
| `DELETE` | `/api/events/:id` | Event Creator | — | `200` `{ deleted: true, id }` | `400` invalid ID, `401` unauthenticated, `403` not creator, `404` not found |

---

## Domain Events

| Event Name | Direction | Payload | Consumer |
|------------|-----------|---------|----------|
| `event.attended` | Emitted by `EventsService.attend()` | `{ eventId, eventTitle, attendeeId, organizerId }` | `EventAttendedListener` (`src/core/notifications/`) creates a notification for the organizer (skipping self-RSVP) linking to `/events/:id`. |

---

## Risky Rules & Proving Tests

| # | Risky Rule | Unit / Contract Test | E2E Test (`test/events.e2e-spec.ts`) |
|---|------------|----------------------|--------------------------------------|
| 1 | Module loads only when `ENABLED_MODULES` includes `events` | `test/events.contract.spec.ts` | Booted with `ENABLED_MODULES=events` |
| 2 | Public reads; all writes require JWT auth (`401`) | `test/events.contract.spec.ts` | `allows public reads and blocks unauthenticated writes with 401` |
| 3 | Only members of a community can create events in it (`403`) | `events.service.spec.ts` | `rejects event creation by a non-member with 403` |
| 4 | Past start times & invalid ObjectIds are rejected (`400`) | `events.service.spec.ts` | `rejects past start dates and malformed inputs with 400` |
| 5 | Repeating RSVP by the same user is idempotent (`$addToSet`) | `events.service.spec.ts` | `enforces idempotent RSVP, capacity limit (409)...` |
| 6 | Atomic capacity guard prevents overbooking (`409 Conflict`) | `events.service.spec.ts` | `enforces idempotent RSVP, capacity limit (409)...` |
| 7 | Canceling RSVP frees the seat for another attendee | `events.service.spec.ts` | `enforces idempotent RSVP, capacity limit (409)...` |
| 8 | Only the event creator can delete the event (`403` for others) | `events.service.spec.ts` | `restricts event deletion to the creator (403 for others, 200 for creator)` |
| 9 | RSVP emits `event.attended` and notifies the organizer | `event-attended.listener.spec.ts` | `enforces idempotent RSVP, capacity limit (409)...` |
