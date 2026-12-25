# B. Product backlog

The list is ordered: the top item is done first. The Must items are the MVP. Estimates are in hours and were made bottom-up, separately for each developer. "Mine" is the work of Ayan Matayev, "Partner" is the work of Mirasbek Idiatulla.

The same items are in `B-product-backlog.csv`, ready for import into the YouTrack project RMM (https://ayanshayan.youtrack.cloud/projects/RMM). The requirement identifier is in the summary of each item.

| Order | Requirement | Item | Priority | Hours | Mine | Partner | Sprint |
|---|---|---|---|---|---|---|---|
| PB-01 | NFR-08, NFR-05 | Database schema with constraints, idempotent writes | Must | 1 | 0 | 1 | 1 |
| PB-02 | FR-01 | Registration | Must | 4 | 2 | 2 | 1 |
| PB-03 | FR-02 | Sign-in and sign-out | Must | 3 | 1 | 2 | 1 |
| PB-04 | FR-04 | Lifestyle questionnaire | Must | 6 | 4 | 2 | 1 |
| PB-05 | NFR-02 | Security | Must | 2 | 0 | 2 | 1 |
| PB-06 | NFR-09 | Collect labeled pairs from 30 students | Must | 6 | 4 | 2 | 1 |
| PB-07 | FR-03 | Student profile | Must | 4 | 2 | 2 | 2 |
| PB-08 | FR-05 | Preferences and mandatory constraints | Must | 3 | 2 | 1 | 2 |
| PB-09 | FR-06 | Candidate discovery | Must | 4 | 1 | 3 | 2 |
| PB-10 | FR-07 | Compatibility prediction | Must | 3 | 0 | 3 | 2 |
| PB-11 | FR-08 | Ranking | Must | 4 | 2 | 2 | 2 |
| PB-12 | NFR-03 | Privacy | Must | 1 | 1 | 0 | 2 |
| PB-13 | NFR-10 | Honest presentation of scores | Must | 1 | 1 | 0 | 2 |
| PB-14 | FR-09 | Compatibility explanation | Must | 3 | 2 | 1 | 3 |
| PB-15 | FR-12 | Questionnaire update | Must | 3 | 2 | 1 | 3 |
| PB-16 | FR-13 | Consent and account deletion | Must | 3 | 1 | 2 | 3 |
| PB-17 | FR-14 | Matching error handling | Must | 2 | 1 | 1 | 3 |
| PB-18 | NFR-01 | Performance | Must | 1 | 0 | 1 | 3 |
| PB-19 | NFR-04 | Usability | Must | 5 | 5 | 0 | 3 |
| PB-20 | NFR-09 | Train the model and run the evaluation gate | Must | 4 | 0 | 4 | 3 |
| PB-21 | FR-20 | Profile visibility | Should | 3 | 1 | 2 | not planned |
| PB-22 | FR-10 | Candidate profile page | Should | 4 | 3 | 1 | not planned |
| PB-23 | FR-11 | Search filters | Should | 5 | 3 | 2 | not planned |
| PB-24 | NFR-07 | Compatibility | Should | 4 | 4 | 0 | not planned |
| PB-25 | NFR-06 | Maintainability | Should | 4 | 2 | 2 | not planned |
| PB-26 | FR-16 | Student status verification | Could | 6 | 2 | 4 | not planned |
| PB-27 | FR-17 | Reporting a student | Could | 4 | 2 | 2 | not planned |
| PB-28 | FR-18 | Saved candidates | Could | 3 | 2 | 1 | not planned |
| PB-29 | FR-19 | Report review and blocking | Could | 6 | 0 | 6 | not planned |
| PB-30 | FR-15 | In-app chat | Won't | 16 | 8 | 8 | not planned |

| Priority | Items | Hours |
|---|---|---|
| Must | 20 | 63 |
| Should | 5 | 20 |
| Could | 4 | 19 |
| Won't | 1 | 16 |

**MVP.** A student registers, fills in the questionnaire and preferences, receives a ranked list of eligible candidates with explanations, and can delete the account.

Items without a sprint are taken in this order if hours remain, or after the course as part of the graduation project. NFR-05 shares item PB-01 with NFR-08. NFR-09 has two items, because pairs are collected in Sprint 1 and the model is trained in Sprint 3.
