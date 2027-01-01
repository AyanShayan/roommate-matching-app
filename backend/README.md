# Backend API

The NestJS server of RoommateMatch with a PostgreSQL database (Prisma). Implemented so far: the database schema (PB-01).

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
```

## Test

The tests delete all rows, so they accept only a database whose name ends with `_test`.

```
export DATABASE_URL=postgresql://roommate:roommate@localhost:5432/roommatematch_test
npm run db:deploy
npm test
```

In Windows PowerShell, write `$env:DATABASE_URL="..."` instead of `export`.
