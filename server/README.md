# Last Mile Delivery Tracker — Backend

TypeScript + Express + Prisma + PostgreSQL (Neon). Backend-first build, per `04_BUILD_PLAN.md`.

## Setup

```bash
npm install
cp .env.example .env   # fill in DATABASE_URL (Neon), JWT secrets, GOOGLE_CLIENT_ID, etc.
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run seed
npm run dev
```

Server starts on `http://localhost:4000`. Health check: `GET /health`.

## Project status (M1 — Foundation)

Implemented:
- Prisma schema matching `03_DATABASE_AND_API.md` in full (all tables, enums, relations).
- Identity domain: register, login, JWT access + rotating refresh tokens, `GET /auth/me`.
- Role guard middleware + Admin-MFA gate (`requireAdminMfa`) ready to mount on
  Configuration/Billing/Assignment-override routes once those domains land.
- TOTP MFA (setup/confirm/challenge/backup-code/disable) — Admin only, per BR-014.
- Google SSO (`POST /auth/google`) — Customer/Agent only, auto-link only on verified email
  (BR-016, BR-017), hard-rejects Admin.
- Login + MFA-challenge rate limiting.
- Idempotency middleware (generic, ready to mount on `POST /orders` and payment endpoints) — BR-015.
- Seed script: 1 Admin, 2 zones (4 pincodes), 4 rate cards, base Configuration values.

Not yet implemented (next milestones, see `04_BUILD_PLAN.md`):
M2 Configuration CRUD · M3 Pricing engine · M4 Orders · M5 Assignment · M6 Lifecycle/Tracking ·
M7 Billing/Invoicing · M8 Reschedule · M9 Notifications · M10 Webhooks · M11 wiring MFA gate
onto real routes · M12 hardening pass.

## Notes / known gaps to close before M11

- `mfa_secret` is stored as plaintext in this scaffold — wire up encryption-at-rest
  (`MFA_ENCRYPTION_KEY`) before this goes anywhere near production data.
- SMS notifications are stubbed/descoped per `01_REQUIREMENTS.md` §7 — email only this round.
- No real payment gateway — Billing is an internal ledger only (see `02_SYSTEM_DESIGN.md` §4.5).

## Tech choices

See `04_BUILD_PLAN.md` §1 for the full rationale (Neon, Prisma, otplib, google-auth-library, etc).
