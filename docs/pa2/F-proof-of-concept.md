# F. Proof of concept: the compatibility prediction pipeline

Code: `ml-service/`. Instructions: `ml-service/README.md`.

## Status in one sentence

The pipeline and its tests work, but **the pass condition of Sketch 4 is not met: 0 of the 100 required labeled pairs of real students have been collected**, so the project does not know yet whether the model beats the rules.

The proof of concept covers the riskiest part of the whole project (Sketch 4). The code belongs to the ML Service, which my partner continues. My part of the revised plan is the collection of pairs.

## 1. Technical questions

| | Question | Pass condition | Result |
|---|---|---|---|
| Q1 (Sketch 4) | Does Logistic Regression predict mutual acceptance of real students better than the rules and the majority class? | At least 100 labeled pairs, and a higher mean F1 over 3 test groups | **Not passed.** No real pairs yet |
| Q2 | Does the pipeline work from CSV files to a versioned score, without an invented score on errors? | All automated tests pass | **Passed.** 14 of 14 test cases (9 test functions) |
| Q3 | Would the experiment of Sketch 4 give the right answer, if we had the data? | When the rules are already right, it approves the model in at most 5% of runs; when the model is truly better, it approves it in at least 80% | **Failed as planned in Sketch 4, passed after adding a margin of 0.05** |
| Q4 | Is scoring fast enough for NFR-01? | p95 below 1 s for 100 candidates | **Passed.** p95 = 4.5 ms (100 requests, 2 CPU cores, client on the same machine, trained model in use) |

Q3 is about the experiment, not about students. Its data are synthetic: the answers are random and the "true" taste of the students is set by me.

## 2. What was built

`PairFeatureBuilder` turns the answers of two students into ten similarities (features F01 to F10 of `docs/ml-research/ml-model-design.md`). `EvaluationGate` runs the protocol of Sketch 4: train on all groups but one, test on the remaining one, compare with both baselines. All decision thresholds are chosen on training pairs only. `PredictionApi` returns scores and names the method.

## 3. Result of Q3

300 simulated experiments per row. "Approved" is the share of experiments in which the model passes.

| True situation | Students | Pairs | F1 model | F1 rules | Approved, no margin (Sketch 4) | Approved, margin 0.05 |
|---|---|---|---|---|---|---|
| The rules are already right | 30 | 135 | 0.719 | 0.754 | **21.7%** | **2.0%** |
| The rules are already right | 60 | 270 | 0.744 | 0.758 | 29.7% | 0.7% |
| Students value other things than the rules assume | 30 | 135 | 0.815 | 0.714 | 97.3% | **83.7%** |
| Students value other things than the rules assume | 60 | 270 | 0.836 | 0.723 | 100% | 96.7% |
| Decisions do not depend on the answers | 30 | 135 | 0.430 | 0.503 | 10.7% | 0.3% |

All rows, including 90 students and a margin of 0.10: `ml-service/results/design_check.csv`.

In the first situation the model cannot be truly better, yet the rule "higher F1 wins" approves it in about one experiment of five. The difference is luck of a small sample. With a margin of 0.05 this almost disappears, and a truly better model is still found in 84% of experiments with 30 students.

**Limits.** The percentages depend on my assumptions: 60% of single answers are "yes", the noise of a decision is 0.10, and only one kind of difference from the rules was simulated. Real students may behave differently.

## 4. Effect on the design

1. NFR-09 and `EvaluationGate` now require a margin of 0.05 (`A-srs.md`).
2. The app ranks by rules until a model passes on real pairs (ADR-2). A model trained on synthetic pairs is refused by the code (test ML-01).
3. The features are built inside the ML Service, not in the Backend API (ADR-1).

## 5. Revised plan for Q1

| Step | When |
|---|---|
| Form without names, with consent text and 12 questions; 3 groups of 10 students | 4 to 6 January 2027 |
| Students answer, then say yes or no to 9 anonymized profiles of their group | 7 to 17 January |
| Check on 10 January: at least 50 labeled pairs, otherwise risk plan R-01 starts | 10 January |
| Run the gate on the real files (partner), report the result whatever it is | 1 to 14 February |

If the gate fails, risk plan R-03 applies.

## 6. How to repeat

```
cd ml-service
python -m pytest
python -m experiment.run_design_check --runs 300
python -m experiment.run_gate --answers data/synthetic/answers.csv --decisions data/synthetic/decisions.csv --trained-on synthetic
```

The last command prints F1 0.739 for the model and 0.671 for the rules on one synthetic sample. The gate passes, and the service still refuses the model, because it was not trained on real pairs.
