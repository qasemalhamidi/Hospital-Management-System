# Hospital Management System — NestJS + Next.js

Full migration of the original **FastAPI + SQLAlchemy** backend and **React/Vite** frontend
to **NestJS** and **Next.js (App Router)**, on **PostgreSQL**, keeping the same table/column
structure, the same JWT auth flow, the same roles, and the same UI/UX (Arabic/English + RTL).

Both the backend (`npx nest build`) and frontend (`npx next build`) were verified to compile
with **zero TypeScript errors** and the Next.js app builds all 14 routes successfully.

## Quickest way to run it: Docker Compose

No manual PostgreSQL setup needed — this spins up Postgres + the NestJS API + the Next.js app:

```bash
docker compose up --build
```

Then open **http://localhost:3000**. First-time setup:
1. Open `/register` and create your account — **the first account registered automatically
   becomes the admin**. Every later public signup is forced to the `patient` role.
2. Log in. As admin, create staff accounts (doctor, nurse, receptionist, ...) from the
   **Users** page; the tables were already created on first boot (`synchronize: true`).

To stop: `Ctrl+C`, then `docker compose down` (add `-v` to also wipe the database volume).

## Manual setup (without Docker)

```bash
# Backend
cd backend
cp .env.example .env   # fill in your PostgreSQL credentials
npm install
npm run start:dev      # http://localhost:8000

# Frontend
cd frontend
cp .env.local.example .env.local
npm install
npm run dev             # http://localhost:3000 (proxies /api/v1/* to :8000)
```

`synchronize: true` in `app.module.ts` creates the tables automatically against an empty
PostgreSQL database — convenient for local dev. Switch it to `false` and add TypeORM
migrations before pointing this at production data.

## Project structure

### Backend (`/backend`) — NestJS + TypeORM + PostgreSQL

All 9 modules from the original FastAPI routers, each with entity → dto → service →
controller → module, registered in `app.module.ts`:

| Module | Endpoints |
|---|---|
| `auth` | register, login, refresh, me |
| `users` | full CRUD (admin only) |
| `patients` | full CRUD + search + soft delete |
| `doctors` | full CRUD, linked 1:1 to a `users` row |
| `appointments` | full CRUD + status transitions, filter by doctor/patient/date/status |
| `medical-records` | full CRUD with nested prescriptions (create/update in one call) |
| `lab-tests` | full CRUD, status workflow (ordered → collected → processing → completed) |
| `radiology` | full CRUD, status workflow (ordered → scheduled → completed) |
| `pharmacy` | medicines CRUD (stock/expiry tracking) + dispenses (stock-checked, decrements on complete) |
| `billing` | invoices with line items, payments (auto-updates paid/partial/paid status), cancel |
| `analytics` | overview, appointments-by-month, revenue-by-month, patients-by-gender, upcoming-appointments — same aggregation queries as the FastAPI `analytics.py` router, translated to TypeORM query builders |

Shared infrastructure in `common/`: `UserRole` enum, `@Roles()` decorator, `JwtAuthGuard`,
`RolesGuard`, `@CurrentUser()` decorator, global HTTP exception filter — direct equivalents
of the old `security.py`'s `get_current_user` / `require_roles`.

### Frontend (`/frontend`) — Next.js 14 App Router

- `lib/apiClient.ts`: axios instance + interceptors (attach token, auto-refresh on 401)
- `store/authStore.ts`, `store/settingsStore.ts`: Zustand stores (auth state, theme, ar/en + RTL)
- `i18n/translations.ts` + `useT()`/`useDir()`: full Arabic/English strings for every page
- `lib/api/*.ts`: one typed API client module per backend module
- Pages under `(dashboard)/`, one per module: `patients`, `doctors`, `appointments`,
  `records` (medical records + nested prescriptions form), `lab`, `radiology`, `pharmacy`,
  `billing` (invoice items + payments), `users` (admin only, hidden from the sidebar for
  other roles)
- `dashboard/page.tsx`: real analytics widgets (stat cards, appointments-per-month bar list,
  upcoming appointments) wired to the `analytics` endpoints
- `(auth)/login`, `(auth)/register`: same forms/flow as the original pages
- `(dashboard)/layout.tsx`: sidebar with all sections, language toggle, logout
- `middleware.ts`: redirects unauthenticated visitors to `/login` for every dashboard route

## Notes on a couple of practical details

- **Creating a doctor** requires an existing `users` row with role `doctor` — create the user
  first from the Users page (admin only), then create the doctor profile with that user's ID.
- **Dispensing medicine**: a dispense is created as `pending` against a prescription, then
  `PATCH /pharmacy/dispenses/:id/complete` decrements stock and marks it `dispensed`
  (stock is re-checked at completion time, not just at creation).
- **Invoice totals** are computed server-side from the line items (`subtotal - discount + tax`);
  payments accumulate into `paidAmount` and flip the invoice to `partial` or `paid` automatically.
