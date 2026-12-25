# ADR-3. Keep all data in PostgreSQL behind the Backend API

Status: proposed, for the design review. Author: Ayan Matayev.

## Context

The Mobile App needs profiles, answers and preferences (FR-03, FR-04, FR-05). FR-06 compares the mandatory constraints of both students. FR-13 deletes everything about one student. NFR-03 requires storage in Kazakhstan, and NFR-08 requires that the database itself rejects inconsistent records.

## Options

| Option | For | Against |
|---|---|---|
| 1. PostgreSQL, reached only through the Backend API | Foreign keys and unique constraints (NFR-08); FR-06 is one SQL query; can run on any server in Kazakhstan (NFR-03) | The API, migrations and backups must be written and maintained |
| 2. Cloud Firestore, used directly from the Mobile App | Less backend code, offline cache, live updates | No Firestore location in Kazakhstan (NFR-03); no foreign keys (NFR-08); FR-06 would need the data of other students on the phone or extra server code |
| 3. MongoDB behind the Backend API | Flexible documents, can also run in Kazakhstan | Links between users are not enforced by the database (NFR-08) |

## Decision

Option 1. NFR-03 rules out option 2, and NFR-08 decides between options 1 and 3. `ON DELETE CASCADE` on the user's id also makes FR-13 one statement that a test can check.

## Consequences

- Cost: each screen waits for an API endpoint, so contracts are agreed before every sprint (risk R-04). The server and its backups also need time.
- Limitation: the Mobile App has no offline mode in this course.
- Backups must also stay in Kazakhstan.
