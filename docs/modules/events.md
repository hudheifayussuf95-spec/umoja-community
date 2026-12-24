# Events Module — Specification & Testing Plan

## 1. Module Manifest

- **ID:** `events`
- **Name:** `Events`
- **Version:** `1.1.0`
- **Feature Flag:** Backend `ENABLED_MODULES=events` | Frontend `VITE_ENABLED_MODULES=events`
- **Route Prefix:** `/api/events` (backend) | `/events` (frontend)

---

## 2. Schema (`CommunityEvent`)

| Field | Type | Required | Constraints / Default |
|-------|------|----------|-----------------------|
| `_id` | `ObjectId` | Yes | Auto-generated |
| `community` | `ObjectId` (`Community`) | Yes | Must reference an existing community |
| `title` | `string` | Yes | Non-empty, trimmed |
| `description` | `string` | No | Default `''` |
| `location` | `string` | No | Default `''` |
| `startsAt` | `Date` | Yes | Must be a valid ISO date in the future |
| `maxAttendees` | `number \| null` | No | Optional integer `>= 1`, default `null` (unlimited) |
| `createdBy` | `ObjectId` (`User`) | Yes | Authenticated creator's user ID |
| `attendees` | `ObjectId[]` (`User`) | Yes | Default `[]`, deduplicated via `$addToSet` |
| `createdAt`, `updatedAt` | `Date` | Yes | Managed by Mongoose `timestamps: true` |

---

## 3. Core Catalogue Event

- **Event Name:** `event.attended` (`src/modules/events/event-attended.event.ts`)
- **Payload:** `{ eventId, eventTitle, attendeeId, organizerId }`
- **Consumer:** `EventAttendedListener` in `src/core/notifications/` notifies the organizer whenever another member RSVPs.

---

## 4. Agreed REST API Table

| Method | Endpoint | Access | Request Body / Query | Success | Error Responses |
|--------|----------|--------|----------------------|---------|-----------------|
| `GET` | `/api/events` | Public | `?communityId=<ObjectId>` (optional) | `200` list sorted by `startsAt` | `400` invalid `communityId` |
| `GET` | `/api/events/:id` | Public | — | `200` event | `400` invalid ID, `404` not found |
| `POST` | `/api/events` | Community Member | `{ communityId, title, startsAt, description?, location?, maxAttendees? }` | `201` created event | `400` validation / past date, `401` unauthenticated, `403` non-member, `404` community not found |
| `POST` | `/api/events/:id/attendees` | Authenticated | — | `201` updated event | `400` invalid ID, `401` unauthenticated, `404` not found, `409` capacity reached |
| `DELETE` | `/api/events/:id/attendees` | Authenticated | — | `200` updated event | `400` invalid ID, `401` unauthenticated, `404` not found |
| `DELETE` | `/api/events/:id` | Event Creator | — | `200` `{ deleted: true, id }` | `400` invalid ID, `401` unauthenticated, `403` not creator, `404` not found |

---

## 5. Risky Rules & Test Coverage Matrix

| # | Risky Rule | Unit Test (`events.service.spec.ts`) | Contract / E2E Test (`test/`) |
|---|------------|--------------------------------------|-------------------------------|
| 1 | Module loads only when `ENABLED_MODULES` includes `events` | — | `test/events.contract.spec.ts` |
| 2 | Read routes are public; all write routes require JWT auth | — | `test/events.contract.spec.ts` & `test/events.e2e-spec.ts` |
| 3 | Non-members cannot create an event in a community (`403`) | ✅ | `test/events.e2e-spec.ts` |
| 4 | Past start dates are rejected (`400`) | ✅ | `test/events.e2e-spec.ts` |
| 5 | Invalid ObjectIds & malformed DTOs are rejected (`400`) | ✅ | `test/events.e2e-spec.ts` |
| 6 | Duplicate RSVP by the same user is idempotent (`$addToSet`) | ✅ | `test/events.e2e-spec.ts` |
| 7 | Capacity limit (`maxAttendees`) prevents overbooking (`409`), while already-attending user stays idempotent | ✅ | `test/events.e2e-spec.ts` |
| 8 | Canceling RSVP frees a capacity seat (`DELETE /attendees`) | ✅ | `test/events.e2e-spec.ts` |
| 9 | Only the event creator can delete an event (`403` for others) | ✅ | `test/events.e2e-spec.ts` |
| 10 | RSVP emits `event.attended` and creates an organizer notification | ✅ | `test/events.e2e-spec.ts` |
