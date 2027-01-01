# Backend API

The NestJS server of RoommateMatch with a PostgreSQL database (Prisma). Implemented so far: the database schema (PB-01), registration, sign-in and sign-out (PB-02, PB-03), their security (PB-05) and the lifestyle questionnaire (PB-04). The contract with the Mobile App is [docs/api/openapi.yaml](../docs/api/openapi.yaml).

Use invented accounts only: consent (FR-13) is not implemented yet.

Needs Node.js 22 or newer and PostgreSQL 16 or newer.

## Install

Create a role and two databases once. The password is for a local computer only.

```
psql -h localhost -U postgres -c "CREATE ROLE roommate LOGIN CREATEDB PASSWORD 'roommate'" -c "CREATE DATABASE roommatematch OWNER roommate" -c "CREATE DATABASE roommatematch_test OWNER roommate"
```

```
cd backend
npm ci
cp .env.example .env            # Windows: copy .env.example .env
npm run build
npm run db:deploy
npm start
```

The server listens on port 3000, like the mock server of the Mobile App, so the app needs no other setting. Stop the mock server first.

## Security (NFR-02)

- Passwords are stored as bcrypt hashes, session tokens as SHA-256 hashes.
- The access guard covers every endpoint. Only those marked `@Public()` work without a token.
- A session ends after 7 days or at sign-out.

## Test

The tests delete all rows, so they accept only a database whose name ends with `_test`.

```
export DATABASE_URL=postgresql://roommate:roommate@localhost:5432/roommatematch_test
npm run db:deploy
npm test
```

In Windows PowerShell, write `$env:DATABASE_URL="..."` instead of `export`.
