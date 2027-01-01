# D. Architecture diagrams

Notation: C4 model for the context, container and component diagrams; UML for the sequence diagram and the data model. The PlantUML sources and SVG versions are in `diagrams/`.

## 1. Context

![Context](diagrams/01-context.png)

No outside system is connected in the current scope (Sketch 1).

## 2. Containers

![Containers](diagrams/02-container.png)

The Mobile App never calls the ML Service directly. The Backend API sends answers and random references, not names or emails.

Change from Sketch 5: the Backend API sends answers instead of ready pair features. The features are built only inside the ML Service, so training and serving use the same code (ADR-1).

## 3. Components

![Backend API](diagrams/03a-component-backend-api.png)

![ML Service](diagrams/03b-component-ml-service.png)

## 4. Sequence: a student gets ranked candidates

![Sequence](diagrams/04-sequence-matches.png)

The scenario starts when a registered student with saved answers opens Matches and ends when the explanation of one candidate is on the screen. It covers FR-06, FR-07, FR-08, FR-09 and FR-14. 

## 5. Data model

![Data model](diagrams/05-data-model.png)

A link with multiplicity 2 joins two different users: for example, a `CompatibilityPrediction` has a student and a candidate. Changes from the draft in SRS 1.0:

- `QuestionnaireResponse` is one row per student with typed columns, so a second answer set is impossible (NFR-08). `QuestionnaireQuestion` is no longer needed.
- `Recommendation` is merged into `CompatibilityPrediction`, which stores the score, method and model version.
- `Session`, `Report` and `SavedCandidate` are added for FR-02, FR-17 and FR-18.

## Names in the diagrams and in the code

Names are identical everywhere. "Planned" parts do not exist yet and must use these names.

| Name | Level | Source code |
|---|---|---|
| Mobile App | Container | planned: `mobile/` |
| Backend API | Container | in development: `backend/` |
| ML Service | Container | **runs:** `ml-service/` |
| PostgreSQL Database | Container | **runs:** `backend/prisma/schema.prisma` |
| AuthModule | Component of Backend API | **runs:** class `AuthModule` in `backend/src/auth/auth.module.ts` |
| ProfileModule | Component of Backend API | planned: class `ProfileModule` |
| QuestionnaireModule | Component of Backend API | **runs:** class `QuestionnaireModule` in `backend/src/questionnaire/questionnaire.module.ts` |
| RecommendationModule | Component of Backend API | planned: class `RecommendationModule` |
| PrivacyModule | Component of Backend API | planned: class `PrivacyModule` |
| ModerationModule | Component of Backend API | planned: class `ModerationModule` |
| PredictionApi | Component of ML Service | **runs:** `app/prediction_api.py` |
| PairFeatureBuilder | Component of ML Service | **runs:** class `PairFeatureBuilder` in `app/pair_feature_builder.py` |
| RuleBasedScorer | Component of ML Service | **runs:** class `RuleBasedScorer` in `app/rule_based_scorer.py` |
| CompatibilityModel | Component of ML Service | **runs:** class `CompatibilityModel` in `app/compatibility_model.py` |
| EvaluationGate | Component of ML Service, offline | **runs:** `experiment/evaluation_gate.py` |
| PairDataset | Component of ML Service, offline | **runs:** class `PairDataset` in `experiment/pair_dataset.py` |
