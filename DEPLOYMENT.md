# Umoja Community — Week 8 Deployment & Demo Guide

This guide matches the exact directory layout of **this repository** (NestJS API at the repository root `src/`, React + Vite client in `apps/web/`).

---

## 1. Production Database (MongoDB Atlas)

1. In [MongoDB Atlas](https://cloud.mongodb.com), create a dedicated production database user with a strong generated password.
2. Under **Network Access**, allow access from `0.0.0.0/0` (required for Render's dynamic outbound IPs).
3. Copy the connection string and append the database name:
   ```text
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/umoja_community_prod?retryWrites=true&w=majority
   ```

---

## 2. Deploy Backend API on Render

On [render.com](https://render.com): **New -> Web Service** -> connect `hudheifayussuf95-spec/umoja-community` (`master` branch) and configure:

| Render Setting | Value |
|----------------|-------|
| **Root Directory** | *(leave blank)* |
| **Build Command** | `npm ci --include=dev && npm run build` |
| **Start Command** | `node dist/main.js` |
| **Health Check Path** | `/api/health` |

Set these **Environment Variables** in Render:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Your MongoDB Atlas production URI |
| `JWT_ACCESS_SECRET` | New long random secret (never reuse dev secrets) |
| `JWT_REFRESH_SECRET` | New long random secret (different from access secret) |
| `ENABLED_MODULES` | *(leave empty first, then set to `events` in Step 4)* |
| `WEB_URL` | Your Vercel URL once created (e.g. `https://umoja-community.vercel.app`) |

Deploy and verify:
```text
GET https://umoja-community-api.onrender.com/api/health
-> {"status":"ok","service":"umoja-community"}
```

---

## 3. Deploy Frontend Web App on Vercel

1. Update [apps/web/vercel.json](apps/web/vercel.json) so `<your-api>.onrender.com` points to your live Render hostname, then commit and push.
2. On [vercel.com](https://vercel.com): **Add New -> Project** -> import `hudheifayussuf95-spec/umoja-community` and configure:

| Vercel Setting | Value |
|----------------|-------|
| **Root Directory** | `apps/web` |
| **Install Command** | `npm ci` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Environment Variable** | `VITE_ENABLED_MODULES` = *(empty first, then `events` in Step 4)* |

3. Deploy, open the Vercel URL, and register + sign in. If that works, the rewrite rule, Render API, cookies, and MongoDB Atlas are all connected.
4. Set `WEB_URL` in Render to your live Vercel URL.

---

## 4. Progressive Feature Rollout (Flags Off -> On)

1. In Render, change `ENABLED_MODULES` from empty to `events` (service restarts automatically).
2. In Vercel, change `VITE_ENABLED_MODULES` from empty to `events` and redeploy.
3. Verify the live journey on the deployed site:
   - Sign up as a new user, update profile skills, create/join a community.
   - Open **Events**, create an event with `Max attendees = 1`.
   - Sign in as a second user, RSVP to the event (taking the last seat), verify the organizer's `NotificationBell` shows the `event.attended` notification.
   - Sign in as a third user and confirm the event shows **Event full** (`409 Conflict` at API level).
   - Cancel RSVP as the second user and confirm the seat opens back up.

---

## 5. GitHub Branch Protection

In GitHub: **Settings -> Branches -> Add branch protection rule** for `master`:
- Enable **Require status checks to pass before merging** and select `Backend (NestJS)` and `Frontend (React + Vite)`.
- Enable **Require a pull request before merging** (note: on a solo repo, leave "Require approvals" at 0 or keep administrator bypass enabled so you can merge your own PRs).

---

## 6. 7-Minute Demo Day Outline

1. **1 min — Problem & SDG:** Local estates, schools, and cooperatives struggle with fragmented group communication (WhatsApp chaos). Umoja Community supports **SDG 11 (Sustainable Cities & Communities)** with structured communities, profiles, and modular events.
2. **4 min — Live Demo + Risky Rule:** Walk through registration -> joining a community -> creating a capped event (`maxAttendees: 1`) -> filling the last seat -> showing the atomic `409 Conflict` / "Event full" guard -> canceling RSVP to release the seat -> verifying creator-only delete (`403` for others).
3. **1 min — Ecosystem Connection:** Show how `EventsService.attend()` emits `event.attended` to the core `NotificationsModule` without tight coupling, lighting up the shared `NotificationBell` and linking directly to `/events/:id`.
4. **1 min — Hard Problem Solved:** Share how writing real MongoDB e2e tests in CI caught a subtle Mongoose 9 bug where `@Prop({ type: Types.ObjectId })` compiled as `Mixed` instead of `ObjectId` — breaking community creator membership checks — and how switching to `SchemaTypes.ObjectId` fixed all four schemas cleanly.

---

## 7. Problems Hit and How They Were Fixed

| Problem | Cause | Fix |
|---------|-------|-----|
| First Render build failed with `sh: 1: nest: not found` (exit status 127) | `NODE_ENV=production` made `npm ci` skip development dependencies, which include the Nest CLI | Build command changed to `npm ci --include=dev && npm run build` |
| Vercel could not reach the API | `apps/web/vercel.json` still had the `<your-api>` placeholder | Replaced it with `umoja-community-api` |
| Vercel Root Directory was first set to `apps` | The web app is one folder deeper | Set it to `apps/web` |
