# Internal Kudos

Next.js app for giving kudos to colleagues and viewing a team feed, aligned with `KUDOS_FEATURE_SPEC.md`.

## Requirements

- Node.js 20+
- npm

## Setup

1. Copy environment file and adjust if needed:

   ```bash
   cp .env.example .env
   ```

   `SESSION_SECRET` must be **at least 32 characters** (required by `iron-session`).

2. Install dependencies and create the SQLite database:

   ```bash
   npm install
   npx prisma db push
   npm run db:seed
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000). You will be redirected to sign in.

## Demo accounts

All accounts use password: **`password123`**

| Email | Role |
|--------|------|
| `alice@company.internal` | Employee |
| `bob@company.internal` | Employee |
| `carol@company.internal` | Employee |
| `admin@company.internal` | **Administrator** (can Hide / Delete kudos) |

## Features

- **Give kudos:** Dashboard → **Give kudos** → choose colleague, message (max 500 chars), submit.
- **Feed:** Recent kudos on the main dashboard (newest first).
- **Admin moderation:** As `admin@company.internal`, each feed item has **Hide** (sets `hiddenAt`) and **Delete** (soft delete with `deletedAt`). Both remove the item from the public feed.

## API (authenticated)

| Method | Path | Notes |
|--------|------|--------|
| `POST` | `/api/auth/login` | Body: `{ email, password }` |
| `POST` | `/api/auth/logout` | |
| `GET` | `/api/auth/me` | Current user or 401 |
| `GET` | `/api/users` | Colleagues (excludes self) |
| `GET` | `/api/kudos` | Public feed (excludes hidden/deleted) |
| `POST` | `/api/kudos` | Body: `{ to_user_id, message }` |
| `PATCH` | `/api/kudos/:id/hide` | Admin only |
| `DELETE` | `/api/kudos/:id` | Admin only (soft delete) |

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run db:push` — apply Prisma schema to SQLite
- `npm run db:seed` — seed demo users and sample kudos
