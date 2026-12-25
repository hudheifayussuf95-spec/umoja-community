# Umoja Community

**Umoja Community** is a modular full-stack community platform built with **NestJS**, **MongoDB (Mongoose)**, and **React + TypeScript + Vite**. It enables residents, schools, cooperatives, and local groups to create and discover communities, manage memberships and roles, receive event-driven notifications, and enable pluggable feature modules (such as **Events**) via feature flags.

---

## Live Addresses

- **Website:** https://umoja-community.vercel.app
- **API health check:** https://umoja-community-api.onrender.com/api/health

The API runs on Render's free plan, so the first request after a quiet period can take about a minute.

## Deployment, CI & Documentation Deliverables

| Deliverable | Location / Status |
|-------------|-------------------|
| **Live Web App (Vercel)** | https://umoja-community.vercel.app (rewrites `/api/*` via [apps/web/vercel.json](apps/web/vercel.json)) |
| **Live API & Health Check (Render)** | https://umoja-community-api.onrender.com/api/health ([render.yaml](render.yaml)) |
| **CI Pipeline & Branch Protection** | [.github/workflows/ci.yml](.github/workflows/ci.yml) — runs lint, build, 39 unit/contract tests, and 7 MongoDB 8 e2e tests; active ruleset protects `main` |
| **Deployment Guide & Fixes** | [DEPLOYMENT.md](DEPLOYMENT.md) |
| **Contributions & PR History** | [CONTRIBUTIONS.md](CONTRIBUTIONS.md) ([PR #1](https://github.com/hudheifayussuf95-spec/umoja-community/pull/1), [PR #2](https://github.com/hudheifayussuf95-spec/umoja-community/pull/2), [PR #3](https://github.com/hudheifayussuf95-spec/umoja-community/pull/3)) |
| **Events Module Docs** | [src/modules/events/README.md](src/modules/events/README.md) & [docs/modules/events.md](docs/modules/events.md) |

## Modules and SDGs

| Module | Status | SDG |
|--------|--------|-----|
| Events | Built and released | SDG 11: Sustainable Cities and Communities |

The Learning, Work, Marketplace and Security modules in the course plan are not part of this repository.

## Screenshots

![Communities page](docs/screenshots/communities.png)

![Event page](docs/screenshots/event.png)

---

## Key Features

- **Authentication & Session Security**
  - Email/password registration and sign-in with `bcryptjs` password hashing.
  - Short-lived JWT access tokens (`15m`, stored in memory on the client) + rotating `httpOnly` refresh cookies (`7d`, SHA-256 hashed in MongoDB).
  - Automatic session revocation if an already-rotated refresh token is reused.
  - Global `JwtAuthGuard` by default with explicit `@Public()` opt-in.
- **Communities & Role-Based Access Control (RBAC)**
  - Create, browse, search (debounced, case-insensitive, regex-escaped), and join communities (`estate`, `school`, `cooperative`, `other`).
  - Automatic URL-safe slug generation and duplicate conflict handling (`409 Conflict`).
  - Community-scoped `CommunityRolesGuard` (`@CommunityRoles('admin')`) protecting updates.
- **User Profiles**
  - View and edit your profile (`displayName`, `bio`, `location`, `skills`) via `GET /api/users/me` and `PATCH /api/users/me`.
- **Event-Driven Notifications**
  - Joining a community emits a `membership.joined` domain event via `@nestjs/event-emitter`.
  - `MembershipJoinedListener` asynchronously notifies the new member and community admins.
  - Client `NotificationBell` polls `/api/notifications` and marks items read with user-scoped ownership checks.
- **Pluggable Feature Modules (Feature Flags)**
  - Feature modules declare a `ModuleManifest` (`id`, `name`, `version`) and load only when listed in `ENABLED_MODULES` (backend) and `VITE_ENABLED_MODULES` (frontend).
  - Includes the **Events** module (`src/modules/events` & `apps/web/src/modules/events`) with contract tests (`test/events.contract.spec.ts`).

---

## Architecture Overview

```mermaid
flowchart LR
  Web["React + Vite Client (apps/web)"] -- "/api proxy (Bearer JWT + httpOnly Cookie)" --> API["NestJS API (src/)"]
  API --> Core["Core Modules: auth, users, communities, notifications"]
  API --> Flags["Feature Modules (ENABLED_MODULES): events"]
  Core -- "EventEmitter2 (membership.joined)" --> Notif["MembershipJoinedListener"]
  Core --> DB[(MongoDB)]
  Flags --> DB
```

---

## Project Structure

```text
umoja-community/
├── .github/workflows/ci.yml   # Automated lint, build, and test pipeline
├── .env.example               # Backend environment variable template
├── docs/
│   └── design.md              # Architecture, roles, schemas, and API spec
├── src/
│   ├── main.ts                # App bootstrap (/api prefix, ValidationPipe, cookie-parser)
│   ├── app.module.ts          # Root NestJS module + dynamic enabledModules()
│   ├── app.controller.ts      # Public health endpoints (/api, /api/health)
│   ├── core/
│   │   ├── auth/              # JWT auth, refresh rotation, guards, decorators, DTOs
│   │   ├── common/            # ParseObjectIdPipe, Mongo duplicate-key utility
│   │   ├── communities/       # Communities & memberships CRUD, RBAC guard, domain event
│   │   ├── notifications/     # Notification schema, API, and membership-joined listener
│   │   └── users/             # User & embedded Profile schema, profile update API
│   └── modules/
│       ├── module-manifest.ts # Feature module contract & ENABLED_MODULES helper
│       ├── index.ts           # Feature module registry
│       └── events/            # Pluggable Events feature module
├── test/
│   ├── events.contract.spec.ts # Module manifest, routing, flag, and auth contract tests
│   └── app.e2e-spec.ts        # End-to-end health check test
└── apps/
    └── web/                   # React 19 + TypeScript + Vite frontend
        ├── .env.example       # Frontend feature-flag template
        └── src/
            ├── core/          # API client, AuthProvider, AppShell, core pages & components
            └── modules/
                └── events/    # Pluggable Events UI module
```

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Backend** | NestJS 12, TypeScript, Mongoose 9, Passport JWT, `@nestjs/event-emitter`, `class-validator`, `bcryptjs` |
| **Frontend** | React 19, React Router 8, TypeScript, Vite 8 |
| **Database** | MongoDB |
| **Quality & CI** | Jest 30, Supertest, Oxlint (type-aware), Prettier, GitHub Actions |

---

## Getting Started

### Prerequisites

- **Node.js** 22+ (tested on Node 24)
- **MongoDB** running locally on `mongodb://localhost:27017` (or a remote Atlas URI)

### 1. Install Dependencies

```bash
npm install
npm run web:install
```

### 2. Configure Environment Variables

Copy the example environment files for both backend and frontend:

```bash
cp .env.example .env
cp apps/web/.env.example apps/web/.env
```

> **Note:** The **Events** module is gated behind feature flags. Make sure `ENABLED_MODULES=events` (backend) and `VITE_ENABLED_MODULES=events` (frontend) are set when running the app.

### 3. Run in Development

Start the NestJS API (default port `3000`):

```bash
ENABLED_MODULES=events npm run start:dev
```

In a second terminal, start the React client (default port `5173`, proxies `/api` to `http://localhost:3000`):

```bash
npm run web:dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## API Reference

All backend routes are prefixed with `/api`. Routes require a Bearer JWT access token unless marked **Public**.

### Health
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/health` | Public | Service health check |

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/register` | Public | Register a new user; sets `refresh_token` cookie |
| `POST` | `/api/auth/login` | Public | Sign in; returns `{ user, accessToken }` + cookie |
| `POST` | `/api/auth/refresh` | Public | Rotate refresh cookie and issue a new access token |
| `POST` | `/api/auth/logout` | Public | Revoke refresh token and clear cookie |

### Users & Profiles
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/users/me` | Authenticated | Get the signed-in user's profile |
| `PATCH` | `/api/users/me` | Authenticated | Update `displayName`, `bio`, `location`, `skills` |
| `GET` | `/api/users/:id` | Authenticated | Get a user by ObjectId |

### Communities
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/communities?search=` | Public | List communities (optional case-insensitive name search) |
| `GET` | `/api/communities/:id` | Public | Get a single community by ObjectId |
| `POST` | `/api/communities` | Authenticated | Create a community (creator becomes community `admin`) |
| `PATCH` | `/api/communities/:id` | Community Admin | Update community name, description, or type |
| `POST` | `/api/communities/:id/members` | Authenticated | Join a community (emits `membership.joined` event) |

### Notifications
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/notifications` | Authenticated | List latest 20 notifications for current user |
| `PATCH` | `/api/notifications/:id/read` | Authenticated | Mark one of your notifications as read |

### Events Module *(enabled when `ENABLED_MODULES` includes `events`)*
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/events?communityId=` | Public | List upcoming events sorted by `startsAt` (optional community filter) |
| `GET` | `/api/events/:id` | Public | Get a single event by ObjectId |
| `POST` | `/api/events` | Community Member | Create a future event inside a community you belong to (optional `maxAttendees`) |
| `POST` | `/api/events/:id/attendees` | Authenticated | RSVP to an event (idempotent, enforces capacity, emits `event.attended`) |
| `DELETE` | `/api/events/:id/attendees` | Authenticated | Cancel RSVP and free a capacity seat |
| `DELETE` | `/api/events/:id` | Event Creator | Delete an event (restricted to `createdBy`) |

---

## Scripts, Linting & Testing

```bash
# Run backend unit & contract tests
npm test

# Run end-to-end tests (uses in-memory MongoDB — no local mongod needed)
npm run test:e2e

# Run tests with coverage
npm run test:cov

# Lint backend and frontend
npm run lint:all

# Build backend and frontend
npm run build:all

# Format backend TypeScript files
npm run format
```

---

## Documentation

- [docs/design.md](docs/design.md) — System design document (architecture, roles, schemas, API spec)
- [src/modules/events/README.md](src/modules/events/README.md) & [docs/modules/events.md](docs/modules/events.md) — Events module specification, domain events, and risky-rule test matrix
- [DEPLOYMENT.md](DEPLOYMENT.md) — Production deployment guide (MongoDB Atlas, Render, Vercel) and Demo Day outline
- [CONTRIBUTIONS.md](CONTRIBUTIONS.md) — Contributor breakdown and Pull Request links
- [apps/web/README.md](apps/web/README.md) — React + Vite client architecture
