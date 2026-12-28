# G. Effort estimate and sprint plan

## Available hours

| Name | Part of the project | Hours per week | Sprints 1 to 3 (6 weeks) |
|---|---|---|---|
| Ayan Matayev (author) | Mobile App, design, collection of pairs, usability | 6 | 36 |
| Mirasbek Idiatulla | Backend API, database, ML Service | 6 | 36 |
| Total |  | 12 | 72 |

RoommateMatch is a graduation project of two students. This package is my individual submission. I plan and answer for my part; the partner's part is shown because my part depends on it. His hours are from the Project Sketch, and his item estimates must be agreed with him.

Weeks 4 and 11 are not counted as development time. In my plan, week 4 (6 h) goes to this package and the MTR. Week 11 (6 h) goes to the final report, the slides and the demonstration.

## Must items and capacity

|  | Hours | Capacity | Result |
|---|---|---|---|
| **My part**, Must items of SRS 1.0 | 43 | 36 | 7 h too many |
| **My part**, MVP | 31 | 36 | fits, 5 h in reserve |
| Whole project, Must items of SRS 1.0 | 80 | 72 | 8 h too many |
| Whole project, MVP | 63 | 72 | fits, 9 h in reserve |

**Scope reduction.** FR-10, FR-11, NFR-06, NFR-07 moved from Must to Should (17 h). Reasons are in `A-srs.md`, section "Changes from version 1.0".

## Sprints

| Sprint | Dates | Goal | Backlog items | My estimate | My capacity | Partner |
|---|---|---|---|---|---|---|
| 1 | 4 to 17 January 2027 (weeks 5 and 6) | A student can register and answer the questionnaire; at least 100 labeled pairs are collected | PB-01 (NFR-08, NFR-05), PB-02 (FR-01), PB-03 (FR-02), PB-04 (FR-04), PB-05 (NFR-02), PB-06 (NFR-09) | 11 h | 12 h | 11 h of 12 |
| 2 | 18 to 31 January 2027 (weeks 7 and 8) | A student receives a ranked list of eligible candidates on the phone | PB-07 (FR-03), PB-08 (FR-05), PB-09 (FR-06), PB-10 (FR-07), PB-11 (FR-08), PB-12 (NFR-03), PB-13 (NFR-10) | 9 h | 12 h | 11 h of 12 |
| 3 | 1 to 14 February 2027 (weeks 9 and 10) | The MVP is complete, the evaluation gate has run on real pairs, and 5 to 8 students have tested the app | PB-14 (FR-09), PB-15 (FR-12), PB-16 (FR-13), PB-17 (FR-14), PB-18 (NFR-01), PB-19 (NFR-04), PB-20 (NFR-09) | 11 h | 12 h | 10 h of 12 |

Until FR-13 (consent and deletion) is finished in Sprint 3, the app contains only test accounts. The labeled pairs of Sprint 1 are collected separately, on a form with its own consent text and without names. The answers are kept on one computer in Kazakhstan, not in a foreign online form.

## What I need from the partner's part

| Needed for | What | Until |
|---|---|---|
| My items of Sprint 1 | Agreed OpenAPI file; endpoints for registration, sign-in and answers | 10 January 2027 |
| My items of Sprint 2 | Endpoints for profile, preferences and recommendations; ML Service connected | 24 January 2027 |
| My items of Sprint 3 | Consent, deletion and error responses; result of the evaluation gate | 7 February 2027 |

If something is late, I continue with a mock server made from the OpenAPI file (risk R-04).

## Milestones

| Milestone | Date | Result |
|---|---|---|
| M1 | Week 4: 28 December 2026 to 3 January 2027 | MTR and design review: PA2 package, running proof of concept |
| M2 | 17 January 2027 | End of Sprint 1: at least 100 labeled pairs, sign-in and questionnaire work |
| M3 | 31 January 2027 | End of Sprint 2: ranked list works from the phone to the ML Service |
| M4 | 14 February 2027 | End of Sprint 3: MVP complete, results of ML-06, UX and PERF tests |
| M5 | Week 11: 15 to 21 February 2027 | Final defense: report, slides, demonstration |

The dates assume that week 3 of the course is 21 to 27 December 2026. If the course office announces other days for the MTR or the final defense, only this table and the sprint dates change.

## Control

Each Sunday I write my hours spent on every item in YouTrack and compare the state with the partner. A delay of more than 3 hours is the trigger of risk R-02.
