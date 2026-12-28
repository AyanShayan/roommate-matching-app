# ADR-2. Rank by the model only after it passes an evaluation gate

Status: proposed, for the design review. Author: Ayan Matayev.

## Context

FR-07 and the supervisor's feedback FB-01 require machine learning. NFR-09 requires that the model beats the rules. Today there are no labeled pairs of real students, so no model can be shown to work. FR-08 needs a ranking in Sprint 2, and NFR-10 forbids presenting a score as more than it is.

## Options

| Option | For | Against |
|---|---|---|
| 1. Always rank by the model | Simple, follows FB-01 directly | Until real pairs exist, the model would be trained on synthetic data, and its scores would mislead students (NFR-10) |
| 2. Always rank by the rules | Works today, easy to explain (FR-09) | FR-07 and NFR-09 are never met |
| 3. One contract, two scorers, and a gate that approves the model | The app works as soon as FR-08 is built; the model takes over without changes in the Mobile App when NFR-09 is met | Two scorers to maintain, a gate to define and test |

## Decision

Option 3. `PredictionApi` uses `CompatibilityModel` only if the model was trained on real pairs and passed `EvaluationGate`. Otherwise it uses `RuleBasedScorer`. The response always names the method and version, and the app shows them (NFR-10).

The gate asks for at least 100 real pairs and an F1 more than 0.05 above both baselines. The margin comes from the proof of concept: without it, the experiment wrongly approved the model in 22% of simulated runs where the rules were already right; with it, in 2%.

## Consequences

- Cost: if the gate fails, the final version ranks by rules. The project then reports the ML comparison as a negative result, and the supervisor must accept this in view of FB-01.
- Limitation: with 30 students the stricter gate misses a truly better model in about 16% of simulated runs. More students reduce this.
- If the ML Service is down, the rules are not used as a silent replacement. The student sees an error (FR-14).
