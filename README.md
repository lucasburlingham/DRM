# DRM — Deacon Records Manager

A secure Next.js 15 web application for church deacons to manage sensitive life facts about elderly congregants.

## Features

- **Magic-link authentication** — passwordless login via email (SMTP) or SMS (Twilio)
- **RBAC** — three roles: `ADMIN`, `DEACON`, `VIEW_ONLY`
- **Field-level AES-256-GCM envelope encryption** — each congregant has a unique Data Encryption Key (DEK) wrapped by a master key; sensitive sections (next-of-kin, will/legal, technology, home & safety, notes) are encrypted at rest
- **Audit logging** — every view, create, update, and delete is recorded
- **In-memory rate limiting** — per-IP and per-identity limits on the magic-link endpoint
- **httpOnly JWT session cookies** — 8-hour sessions via `jose`
- **Admin panel** — user management, role assignment, deactivation, invite tracking
- **Docker Compose deployment** — multi-stage Dockerfile with PostgreSQL

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5 |
| Database | PostgreSQL 16 via Prisma ORM |
| Styling | Tailwind CSS 3 |
| Auth | Magic links · JWT (`jose`) · httpOnly cookies |
| Encryption | Node.js `crypto` · AES-256-GCM envelope encryption |
| Email | Nodemailer (SMTP) |
| SMS | Twilio |

## Roles

| Role | Capabilities |
|---|---|
| `ADMIN` | Full access, user management, delete records |
| `DEACON` | Create, read, update congregant records |
| `VIEW_ONLY` | Read-only access to congregant records |

## Quick Start (Docker Compose)

```bash
cp .env.example .env
# Edit .env — set APP_MASTER_KEY, JWT_SECRET, and SMTP/Twilio credentials

docker compose up -d
```

The app will be available at `http://localhost:3000`.

### First User

Since there is no self-registration flow, the first admin user must be seeded using the included seed script:

```bash
SEED_ADMIN_EMAIL=admin@example.com npx prisma db seed
# or via SMS login:
SEED_ADMIN_PHONE=+1234567890 npx prisma db seed
```

Then visit `http://localhost:3000/login` and request a magic link for that address.

## Local Development

### Prerequisites

- Node.js 20+
- PostgreSQL 16 (or use `docker compose up db -d`)

### Setup

```bash
# Install dependencies
npm install

# Copy and edit environment variables
cp .env.example .env

# Push the schema to your database
npx prisma db push

# Start the dev server
npm run dev
```

Visit `http://localhost:3000`.

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `APP_MASTER_KEY` | 32-byte hex key for DEK encryption (`openssl rand -hex 32`) |
| `JWT_SECRET` | Secret for signing session JWTs (`openssl rand -hex 32`) |
| `NEXT_PUBLIC_BASE_URL` | Public URL used in magic-link emails/SMS |
| `SMTP_HOST` | SMTP server hostname |
| `SMTP_PORT` | SMTP port (default: 587) |
| `SMTP_SECURE` | `true` for TLS (port 465), `false` for STARTTLS |
| `SMTP_USER` | SMTP username |
| `SMTP_PASS` | SMTP password |
| `SMTP_FROM` | From address in sent emails |
| `TWILIO_ACCOUNT_SID` | Twilio Account SID |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token |
| `TWILIO_PHONE_NUMBER` | Twilio phone number for SMS |

## Encryption Architecture

Each congregant record has a unique **Data Encryption Key (DEK)** generated with `crypto.randomBytes(32)`.

- The DEK is encrypted with the `APP_MASTER_KEY` using AES-256-GCM and stored as `encryptedDek` on the `Congregant` row.
- Sensitive fields (next-of-kin, will/legal, technology, home & safety, notes) are individually encrypted with the DEK and stored as base64-encoded `iv:authTag:ciphertext` strings.
- Rotating the master key requires re-encrypting all DEKs (not all data).

## Database Schema

```
User          — app users (email or phone, role, active)
MagicLink     — single-use login tokens (hashed, TTL 15 min)
Invite        — admin-generated invite tokens (hashed, TTL 24 h)
Congregant    — congregant profile + encrypted sensitive sections
AuditLog      — immutable record of all sensitive operations
```

## Project Structure

```
src/
  app/
    api/
      auth/          # send-link, verify, logout, me
      congregants/   # CRUD for congregant records
      admin/         # users PATCH, invites POST/GET
    dashboard/       # protected pages (congregants, admin)
    login/           # magic-link request page
    auth/verify/     # magic-link / invite verification page
  components/        # NavBar, CongregantsForm, tables, InviteForm
  lib/               # db, crypto, auth, rate-limit, email, twilio, audit
  types/             # shared TypeScript interfaces
  middleware.ts      # route protection + RBAC enforcement
prisma/
  schema.prisma
scripts/
  start.sh           # Docker entrypoint: migrate then start
```

## Security Considerations

- Magic-link tokens are stored only as SHA-256 hashes; the raw token is never persisted.
- Session cookies are `httpOnly`, `sameSite: lax`, and `secure` in production.
- Rate limiting is applied per-IP (5 req/15 min) and per-identity (3 req/15 min).
- The `/api/auth/send-link` endpoint always returns 200 whether or not the user exists (prevents user enumeration).
- All admin endpoints enforce `role === 'ADMIN'` at both middleware and handler level.
- `VIEW_ONLY` users cannot create, update, or delete records.
- Only `ADMIN` users can delete congregant records.

## License

See [LICENSE.md](./LICENSE.md).
