# ADR-1. Run the model in a separate ML Service

Status: proposed, for the design review. Author: Ayan Matayev.

## Context

FR-07 needs a trained scikit-learn model, and NFR-09 needs the same features in training and in use. The Backend API is written in TypeScript. NFR-01 gives a recommendation request 5 seconds. FR-14 requires that a failure of the prediction part never produces a score.

## Options

| Option | For | Against |
|---|---|---|
| 1. Separate Python ML Service (FastAPI), called by the Backend API | One `PairFeatureBuilder` for training and serving (NFR-09). A model crash does not stop sign-in or profiles (FR-14) | A second process to deploy, a network call, a contract to keep |
| 2. Export the model and run it inside the Backend API | One process, no network call | The features must be written again in TypeScript; any difference silently changes scores (NFR-09) |
| 3. Write the whole backend in Python | One language on the server, no network call | A model failure and the account functions share one process; loses the NestJS module structure chosen in Pre-Defense 1 |

## Decision

Option 1. NFR-09 decides: with one feature builder, the model sees in the app exactly what it saw in training. The Backend API sends the answers, and only the ML Service builds features.

The proof of concept supports the choice for NFR-01: 100 candidates were scored with a p95 of 4.5 ms on one machine with 2 CPU cores (trained model loaded from its file, no network between machines).

## Consequences

- Cost: two services to start and host, and an extra contract test. This is risk R-08.
- The Backend API needs a 3-second timeout and must turn every error into a message without a score (FR-14).
- Limitation: every request sends the answers of all eligible candidates, at most 500 per request.
