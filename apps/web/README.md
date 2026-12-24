# Umoja Community — Web Client

React 19 + TypeScript + Vite single-page application for **Umoja Community**.

## Architecture

- **`src/core/`** — Always-on platform shell:
  - `api.ts` — Centralized `apiFetch` helper with `/api` prefixing and `ApiError` normalization.
  - `auth/` — In-memory access token management, deduplicated `refreshSession()` for rotating `httpOnly` refresh cookies, `AuthProvider`, `useAuth`, and `RequireAuth`.
  - `layout/AppShell.tsx` — Top navigation bar, dynamic module links, notification bell, and account controls.
  - `pages/` — `CommunitiesPage` (debounced search + AbortController), `CommunityPage`, `LoginPage`, `RegisterPage`, `ProfilePage`, `NotFoundPage`.
  - `components/` — `CommunityCard`, `JoinButton`, `NotificationBell`.
  - `modules.tsx` — Client feature-module registry controlled by `VITE_ENABLED_MODULES`.
- **`src/modules/`** — Pluggable feature modules:
  - `events/` — `EventsPage`, `EventPage`, and `eventsModule` definition.

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

- `VITE_ENABLED_MODULES`: Comma-separated list of enabled feature module IDs (e.g. `events`).

## Scripts

```bash
npm run dev      # Start Vite dev server on http://localhost:5173 (proxies /api -> localhost:3000)
npm run lint     # Run Oxlint
npm run build    # Type-check with tsc -b and build production bundle
npm run preview  # Preview production build locally
```
