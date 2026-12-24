# Umoja Community — System Design Document

## 1. Overview

**Umoja Community** is a modular community platform designed with a clean separation between **core platform capabilities** (`src/core/`, `apps/web/src/core/`) and **pluggable feature modules** (`src/modules/`, `apps/web/src/modules/`). Feature modules conform to a shared manifest contract and are toggled independently via environment flags.

---

## 2. User Stories

### Implemented (Weeks 1–6)
1. As a visitor, I can register and sign in so that I can participate in communities.
2. As a signed-in user, my session stays active across page reloads via rotating `httpOnly` refresh cookies and ends cleanly on sign-out.
3. As a visitor or member, I can browse and search communities by name (with debounced partial matching) to find groups I care about.
4. As a member, I can join a community and view its details.
5. As a member, I can view and edit my personal profile (display name, bio, location, skills).
6. As a community admin (creator), I can create a community and update its details.
7. As a member or community admin, I receive notifications when a membership join occurs and can mark notifications as read.
8. As a community member, I can browse upcoming events, create events for communities I belong to, and RSVP to attend events (when the `events` feature module is enabled).

### Planned Future Modules
- **Discussions (Posts & Comments)**: Create posts inside communities and reply with threaded comments.
- **Moderation**: Community admins remove rule-breaking members or posts; platform admins suspend users or delete communities.

---

## 3. Roles & Authorization

### Platform Level (`User.role`)
- **`admin`**: Platform-wide administrator.
- **`member`**: Default registered user.

### Community Level (`Membership.role`)
- **`admin`**: Assigned automatically to the community creator; authorized to update community details via `CommunityRolesGuard` (`@CommunityRoles('admin')`).
- **`member`**: Belongs to the community; can participate in community features (such as creating community events).

### Guard Strategy
- `JwtAuthGuard` is registered globally via `APP_GUARD`; every endpoint requires authentication unless explicitly annotated with `@Public()`.
- `ParseObjectIdPipe` validates MongoDB ObjectId route parameters (`400 Bad Request` on malformed IDs).

---

## 4. Data Models (MongoDB / Mongoose)

### `User`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | Primary key |
| `email` | String | Required, unique, lowercase, trimmed |
| `displayName` | String | Required, trimmed |
| `role` | `'member' \| 'admin'` | Default `'member'` |
| `profile` | Embedded `{ bio, location, skills[] }` | Defaults to empty strings / `[]` |
| `passwordHash` | String | `select: false`, bcrypt hashed |
| `refreshTokenHash` | String \| null | `select: false`, SHA-256 hash of active refresh token |
| `createdAt`, `updatedAt` | Date | Managed by Mongoose `timestamps: true` |

### `Community`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | Primary key |
| `name` | String | Required, trimmed; text indexed |
| `slug` | String | Required, unique, lowercase, derived from `name` |
| `description` | String | Default `''`; text indexed |
| `type` | `'estate' \| 'school' \| 'cooperative' \| 'other'` | Required |
| `createdBy` | ObjectId (`User`) | Required |
| `createdAt`, `updatedAt` | Date | Managed by Mongoose `timestamps: true` |

### `Membership`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | Primary key |
| `user` | ObjectId (`User`) | Required |
| `community` | ObjectId (`Community`) | Required |
| `role` | `'member' \| 'admin'` | Default `'member'` |
| **Index** | `{ user: 1, community: 1 }` | Unique (prevents duplicate joins) |

### `Notification`
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | Primary key |
| `user` | ObjectId (`User`) | Required, indexed |
| `type` | String | Event type (e.g. `membership.joined`) |
| `message` | String | Human-readable notification text |
| `link` | String | Optional client route (e.g. `/communities/:id`) |
| `read` | Boolean | Default `false` |

### `CommunityEvent` *(Events Module)*
| Field | Type | Notes |
|-------|------|-------|
| `_id` | ObjectId | Primary key |
| `community` | ObjectId (`Community`) | Required |
| `title` | String | Required, trimmed |
| `description` | String | Default `''` |
| `location` | String | Default `''` |
| `startsAt` | Date | Required |
| `createdBy` | ObjectId (`User`) | Required |
| `attendees` | ObjectId[] (`User`) | Default `[]`, updated idempotently via `$addToSet` |

---

## 5. Event-Driven Decoupling & Feature Module Contract

1. **Domain Events**: `CommunitiesService.join()` emits `membership.joined` via `EventEmitter2`. `NotificationsModule` subscribes via `MembershipJoinedListener`, keeping `CommunitiesModule` decoupled from notification storage.
2. **Feature Module Contract**:
   - Every backend feature module exports a `ModuleManifest` (`{ id, name, version }`), mounts its controller at `@Controller(manifest.id)`, and is conditionally loaded by `enabledModules()` when `manifest.id` appears in `ENABLED_MODULES`.
   - Every frontend feature module exports a `PlatformModule` (`{ id, label, path, element }`) and is conditionally mounted when `id` appears in `VITE_ENABLED_MODULES`.
   - Contract compliance is verified automatically in `test/events.contract.spec.ts`.

---

## 6. Implemented REST API

| Method | Endpoint | Auth | Success | Common Errors |
|--------|----------|------|---------|---------------|
| `GET` | `/api/health` | Public | `200` | — |
| `POST` | `/api/auth/register` | Public | `201` | `400` validation, `409` duplicate email |
| `POST` | `/api/auth/login` | Public | `200` | `401` invalid credentials |
| `POST` | `/api/auth/refresh` | Public (cookie) | `200` | `401` missing/invalid/reused token |
| `POST` | `/api/auth/logout` | Public (cookie) | `200` | — |
| `GET` | `/api/users/me` | JWT | `200` | `401` |
| `PATCH` | `/api/users/me` | JWT | `200` | `400`, `401` |
| `GET` | `/api/users/:id` | JWT | `200` | `400` invalid ID, `404` |
| `GET` | `/api/communities?search=` | Public | `200` | — |
| `GET` | `/api/communities/:id` | Public | `200` | `400` invalid ID, `404` |
| `POST` | `/api/communities` | JWT | `201` | `400`, `401`, `409` duplicate slug |
| `PATCH` | `/api/communities/:id` | Community Admin | `200` | `400`, `403`, `404`, `409` |
| `POST` | `/api/communities/:id/members` | JWT | `201` | `400`, `401`, `404`, `409` already member |
| `GET` | `/api/notifications` | JWT | `200` | `401` |
| `PATCH` | `/api/notifications/:id/read` | JWT | `200` | `400`, `401`, `404` |
| `GET` | `/api/events` | Public | `200` | `404` if module disabled |
| `GET` | `/api/events/:id` | Public | `200` | `400`, `404` |
| `POST` | `/api/events` | Community Member | `201` | `400`, `401`, `403` non-member, `404` |
| `POST` | `/api/events/:id/attendees` | JWT | `201` | `400`, `401`, `404` |
