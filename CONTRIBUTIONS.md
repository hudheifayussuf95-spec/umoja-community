# Contributions

## Hudheifa Yussuf (`@hudheifayussuf95-spec`)

Built and maintained the full-stack **Umoja Community** platform across Weeks 1–8:

- **Core Platform (Weeks 1–5):**
  - System design specification (`docs/design.md`), NestJS + Mongoose backend setup, and React + Vite application shell (`apps/web`).
  - Users & embedded profile management (`GET/PATCH /api/users/me`), communities directory with debounced regex-escaped search, slugs, and membership management.
  - Authentication with `bcryptjs` password hashing, global `JwtAuthGuard` + `@Public()` opt-in, rotating `httpOnly` refresh cookies with reuse revocation, and community-level RBAC (`CommunityRolesGuard`).
- **Notifications & Modular Architecture (Week 6):**
  - Event-driven `NotificationsModule` with `membership.joined` listener and polling `NotificationBell` UI.
  - Feature-flag module contract (`ModuleManifest`, `ENABLED_MODULES`, `VITE_ENABLED_MODULES`) and initial `Events` module.
- **Events Module Hardening, Tests & Bug Fixes (Week 7):**
  - Added Events module specification (`docs/modules/events.md`), future-date validation, atomic `maxAttendees` capacity guard, RSVP cancellation, creator-only deletion, and `event.attended` catalogue notification event.
  - Wrote 11 unit & contract test suites (39 tests) and MongoDB-backed e2e tests (`test/events.e2e-spec.ts`, `test/app.e2e-spec.ts`).
  - Caught and fixed a Mongoose 9 `Types.ObjectId` vs. `SchemaTypes.ObjectId` schema casting bug across all four schemas via e2e CI testing.
  - Pull Request: [PR #1 — Week 7: Build and test Events module](https://github.com/hudheifayussuf95-spec/umoja-community/pull/1)
- **CI/CD, Deployment Readiness & Documentation (Week 8):**
  - Configured GitHub Actions CI (`.github/workflows/ci.yml`) with a live `mongo:8` service container for backend lint, build, unit, and e2e tests plus frontend lint and build.
  - Added production reverse-proxy & `WEB_URL` CORS support, `apps/web/vercel.json` rewrite rules, `render.yaml`, `src/modules/events/README.md`, `DEPLOYMENT.md`, and `CONTRIBUTIONS.md`.
  - Pull Request: [PR #2: Week 8 deployment and documentation](https://github.com/hudheifayussuf95-spec/umoja-community/pull/2)
  - Pull Request: [PR #3: Root Week 8 docs, Render build fix, and live screenshots](https://github.com/hudheifayussuf95-spec/umoja-community/pull/3)

### Development & AI Assistance Disclosure

AI coding tools were used for debugging assistance, test scaffolding, documentation review, and deployment troubleshooting. All architecture decisions, live deployments, configuration, and verification were reviewed and executed by Hudheifa Yussuf.
