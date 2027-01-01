# H. Traceability table

| Requirement | Name | Priority | Backlog item | Architecture component | Test | Test status |
|---|---|---|---|---|---|---|
| FR-01 | Registration | Must | PB-02 | Mobile App, AuthModule | FT-01, FT-02 | passes for the Backend API |
| FR-02 | Sign-in and sign-out | Must | PB-03 | Mobile App, AuthModule | FT-03, FT-04, FT-20 | passes for the Backend API |
| FR-03 | Student profile | Must | PB-07 | Mobile App, ProfileModule | FT-05 | planned |
| FR-04 | Lifestyle questionnaire | Must | PB-04 | Mobile App, QuestionnaireModule | FT-06, FT-07 | passes for the Backend API |
| FR-05 | Preferences and mandatory constraints | Must | PB-08 | Mobile App, ProfileModule | FT-08 | planned |
| FR-06 | Candidate discovery | Must | PB-09 | Mobile App, RecommendationModule | FT-09, FT-19 | planned |
| FR-07 | Compatibility prediction | Must | PB-10 | PredictionApi, PairFeatureBuilder, CompatibilityModel | FT-10, FT-11 | passes |
| FR-08 | Ranking | Must | PB-11 | Mobile App, RecommendationModule, PredictionApi, RuleBasedScorer | FT-12 | passes for the ML Service |
| FR-09 | Compatibility explanation | Must | PB-14 | Mobile App, RecommendationModule | FT-13 | planned |
| FR-10 | Candidate profile page | Should | PB-22 | Mobile App, ProfileModule | FT-14 | planned |
| FR-11 | Search filters | Should | PB-23 | Mobile App, RecommendationModule | FT-15 | planned |
| FR-12 | Questionnaire update | Must | PB-15 | Mobile App, QuestionnaireModule | FT-16 | planned |
| FR-13 | Consent and account deletion | Must | PB-16 | Mobile App, PrivacyModule | FT-17, FT-21 | planned |
| FR-14 | Matching error handling | Must | PB-17 | Mobile App, RecommendationModule, PredictionApi | FT-18 | passes for the ML Service |
| FR-15 | In-app chat | Won't | PB-30 | none (1) | FT-22 | planned |
| FR-16 | Student status verification | Could | PB-26 | Mobile App, AuthModule | FT-23 | planned |
| FR-17 | Reporting a student | Could | PB-27 | Mobile App, ModerationModule | FT-24 | planned |
| FR-18 | Saved candidates | Could | PB-28 | Mobile App, RecommendationModule | FT-25 | planned |
| FR-19 | Report review and blocking | Could | PB-29 | ModerationModule, AuthModule | FT-26 | planned |
| FR-20 | Profile visibility | Should | PB-21 | Mobile App, ProfileModule, RecommendationModule | FT-27 | planned |
| NFR-01 | Performance | Must | PB-18 | Backend API, ML Service | PERF-01 | planned |
| NFR-02 | Security | Must | PB-05 | AuthModule | SEC-01, SEC-04 | passes |
| NFR-03 | Privacy | Must | PB-12 | PostgreSQL Database, PrivacyModule, ProfileModule | PRV-01, SEC-06 | planned |
| NFR-04 | Usability | Must | PB-19 | Mobile App | UX-01 to UX-05 | planned |
| NFR-05 | Reliability | Must | PB-01 | Backend API, PostgreSQL Database | REL-01 | passes |
| NFR-06 | Maintainability | Should | PB-25 | Mobile App, Backend API, ML Service | MNT-01 | planned |
| NFR-07 | Compatibility | Should | PB-24 | Mobile App | CMP-01 | planned |
| NFR-08 | Data integrity | Must | PB-01 | PostgreSQL Database | DI-01 | passes |
| NFR-09 | ML quality | Must | PB-06, PB-20 | EvaluationGate, PairDataset, CompatibilityModel, RuleBasedScorer, PairFeatureBuilder | ML-02 to ML-06 | ML-02 to ML-05 pass; ML-06 planned |
| NFR-10 | Honest presentation of scores | Must | PB-13 | Mobile App, PredictionApi | XP-01, ML-01 | ML-01 passes; XP-01 planned |

(1) FR-15 is a Won't item, so no component is designed for it in this course.

"Passes" means that the automated test runs in `ml-service/tests` or `backend/src/test` today. "Planned" tests are run when the feature is built.

## Every component serves a requirement

| Component | Requirements |
|---|---|
| Mobile App | FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-08, FR-09, FR-10, FR-11, FR-12, FR-13, FR-14, FR-16, FR-17, FR-18, FR-20, NFR-04, NFR-06, NFR-07, NFR-10 |
| Backend API | NFR-01, NFR-05, NFR-06 |
| ML Service | NFR-01, NFR-06 |
| PostgreSQL Database | NFR-03, NFR-05, NFR-08 |
| AuthModule | FR-01, FR-02, FR-16, FR-19, NFR-02 |
| ProfileModule | FR-03, FR-05, FR-10, FR-20, NFR-03 |
| QuestionnaireModule | FR-04, FR-12 |
| RecommendationModule | FR-06, FR-08, FR-09, FR-11, FR-14, FR-18, FR-20 |
| PrivacyModule | FR-13, NFR-03 |
| ModerationModule | FR-17, FR-19 |
| PredictionApi | FR-07, FR-08, FR-14, NFR-10 |
| PairFeatureBuilder | FR-07, NFR-09 |
| RuleBasedScorer | FR-08, NFR-09 |
| CompatibilityModel | FR-07, NFR-09 |
| EvaluationGate | NFR-09 |
| PairDataset | NFR-09 |
