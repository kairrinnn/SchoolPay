# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start development server (port 3000)
npm run build        # Production build
npm run lint         # ESLint via Next.js

npm run db:push      # Push schema changes without migration (quick dev iteration)
npm run db:migrate   # Create and apply a named migration
npm run db:seed      # Seed demo data (school, 3 users, 4 classes, 15 students, payments)
npm run db:studio    # Open Prisma Studio (visual DB browser)
```

> **Windows note:** Prisma generates a DLL that gets locked by the dev server. Stop `npm run dev` before running `npx prisma generate` or `db:migrate`.

## Architecture

### Multi-tenant SaaS
Every DB query is scoped to `schoolId` from the session. There is no shared data between schools. The `schoolId` comes from `(session?.user as any)?.schoolId` in every server component and API route — it is set at login time from `User.schoolId`.

### Auth & RBAC
- **Auth.js v5 beta** (`next-auth@5.0.0-beta`) — config split across `auth.config.ts` (edge-compatible) and `lib/auth.ts` (full, Prisma adapter)
- Roles: `DIRECTOR > ADMIN > ACCOUNTANT`
- `DIRECTOR`: full access including delete and user management
- `ADMIN`: create/edit, no delete
- `ACCOUNTANT`: read + mark payments (no student/class write)
- Permission checks are done inline in each page/route — there is no central middleware guard beyond `auth()` session existence

### Payment Model (critical business logic)
Payments are **additive versements** (installments), not a single record per month:
- `POST /api/payments` — always creates a new Payment row, never upserts
- `PUT /api/payments/[id]` — recalculates status server-side: `amount >= monthlyFee → PAID`, `amount > 0 → PARTIAL`, else `PENDING`
- Status is **never** trusted from the client payload on write
- `remainingBalance = Math.max(0, student.monthlyFee - totalPaidThisMonth)`
- Dashboard/exports must sum all Payment rows for a student×month to get `totalPaid`

### Route Structure
```
app/
  (auth)/          # login, register — no sidebar
  (dashboard)/     # all protected pages — uses DashboardShell with sidebar
    dashboard/     # stat cards + revenue chart + activity feed
    students/      # list + [id] profile + [id]/edit + new
    classes/       # list + [id] (students in class)
    payments/      # list with month/status filter + late/ + [id]/receipt
    reminders/     # reminder history
    settings/      # school settings + user management
    audit/         # audit log viewer (DIRECTOR only)
  api/             # API routes mirror dashboard structure
```

### Data Layer
- **`lib/db.ts`** — singleton Prisma client (avoids connection exhaustion in dev)
- **`lib/auth.ts`** — exports `auth()` for use in server components; session includes `id`, `schoolId`, `role`
- **`lib/audit.ts`** — non-blocking fire-and-forget `logAudit(action, entityId, userId, schoolId, before?, after?)` — failures log to `console.error` but never throw
- **`lib/utils.ts`** — `formatCurrency`, `formatDate`, `formatMonth`, `MONTHS_FR`, `STATUS_COLORS`, `STATUS_LABELS`, `STUDENT_STATUS_LABELS`, `PAYMENT_METHOD_LABELS`
- **`lib/validations.ts`** — Zod schemas for all API inputs

### Key DB Queries Pattern
Prisma Session Mode is in use (Supabase connection pooling). To avoid hitting connection limits, long server components run queries **sequentially** (not `Promise.all`) — see `getDashboardStats` in `dashboard/page.tsx`.

### UI System — "Slate & Signal"
- **Font:** DM Sans (loaded via `@import` in `globals.css`)
- **Sidebar:** `bg-slate-950`, width `w-[216px]`, dark nav items
- **Counter cards:** white + colored left border accent (`border-l-4`)
- **Financial cards:** `bg-slate-900` dark with white text
- **Avatar colors:** generated from first char of initials — `avatarColor()` helper in dashboard and student profile pages
- **Recharts palette:** indigo (`#6366f1`) for "expected", emerald (`#10b981`) for "received"
- All new pages use `text-slate-*` (never `text-gray-*`), `rounded-xl` or `rounded-[2rem]` cards

### Exports
- `GET /api/exports/students` — Excel via `xlsx` library
- `GET /api/exports/payments` — Excel via `xlsx` library
- Both use `Math.max(0, monthlyFee - amountPaid)` for remaining balance (not status-based)

### Email
Reminders sent via **Resend** (`RESEND_API_KEY`). Reminder records are stored in the `Reminder` table with a reference to the sending user.

## Environment Variables
```
DATABASE_URL       # PostgreSQL connection string (Supabase recommended)
AUTH_SECRET        # Random secret for Auth.js session signing
AUTH_URL           # App base URL (http://localhost:3000 in dev)
RESEND_API_KEY     # Resend email service API key
```

## Demo Accounts (after `db:seed`)
| Email | Password | Role |
|---|---|---|
| director@demo.com | demo1234 | DIRECTOR |
| admin@demo.com | demo1234 | ADMIN |
| comptable@demo.com | demo1234 | ACCOUNTANT |
