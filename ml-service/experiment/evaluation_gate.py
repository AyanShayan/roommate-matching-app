"""EvaluationGate: the comparison planned in Sketch 4.

Train on all groups but one, test on the remaining one, repeat for each group.
Groups share no students, so no student is in both training and test data.
"""
from dataclasses import dataclass

import numpy as np
from sklearn.metrics import f1_score
from sklearn.model_selection import LeaveOneGroupOut

from app.compatibility_model import CompatibilityModel
from app.rule_based_scorer import RuleBasedScorer

MIN_PAIRS = 100


@dataclass
class GateResult:
    pairs: int
    f1_model: float
    f1_rules: float
    f1_majority: float
    margin: float = 0.0

    @property
    def passed(self) -> bool:
        return (self.pairs >= MIN_PAIRS
                and self.f1_model > self.f1_rules + self.margin
                and self.f1_model > self.f1_majority + self.margin)


def best_threshold(scores: np.ndarray, y: np.ndarray) -> float:
    """Threshold with the highest F1 on training pairs. Used for both methods alike."""
    order = np.argsort(-scores, kind="stable")
    ranked, hits = scores[order], np.cumsum(y[order])
    f1 = 2 * hits / (np.arange(1, len(y) + 1) + y.sum())   # F1 if the top n are "yes"
    last_of_ties = np.append(ranked[:-1] != ranked[1:], True)
    f1[~last_of_ties] = -1
    return float(ranked[np.argmax(f1)])


def evaluate(data, margin: float = 0.0) -> GateResult:
    rules = RuleBasedScorer()
    model_f1, rules_f1, majority_f1 = [], [], []
    for train, test in LeaveOneGroupOut().split(data.X, data.y, data.groups):
        X, y, X_test, y_test = data.X[train], data.y[train], data.X[test], data.y[test]
        if len(set(y)) < 2:
            raise ValueError("training groups contain only one class")
        model = CompatibilityModel.new_pipeline().fit(X, y)
        p_train, p_test = (model.predict_proba(part)[:, 1] for part in (X, X_test))
        r_train, r_test = rules.score(X), rules.score(X_test)
        majority = np.full(len(y_test), int(y.mean() >= 0.5))
        model_f1.append(f1_score(y_test, p_test >= best_threshold(p_train, y), zero_division=0))
        rules_f1.append(f1_score(y_test, r_test >= best_threshold(r_train, y), zero_division=0))
        majority_f1.append(f1_score(y_test, majority, zero_division=0))
    return GateResult(len(data.y), float(np.mean(model_f1)), float(np.mean(rules_f1)),
                      float(np.mean(majority_f1)), margin)
