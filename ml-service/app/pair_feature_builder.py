"""PairFeatureBuilder: turns the answers of two students into one feature vector.

The same class is used for training and for serving, so both see identical features.
Every feature is symmetric: build(a, b) == build(b, a), because the label is mutual.
Every feature is a similarity from 0 (opposite) to 1 (identical).
"""
import numpy as np

from app.student_answers import StudentAnswers


class PairFeatureBuilder:
    NAMES = [
        "bedtime", "wake", "cleanliness", "noise", "quiet_study",
        "guests", "smoking", "budget", "chores", "conflict",
    ]

    def build(self, a: StudentAnswers, b: StudentAnswers) -> np.ndarray:
        def close(x, y, span):
            return 1 - min(abs(x - y) / span, 1)

        smoking = (not a.smokes or b.accepts_smoker) and (not b.smokes or a.accepts_smoker)
        return np.array([
            close(a.bedtime, b.bedtime, 8),
            close(a.wake, b.wake, 10),
            close(a.cleanliness, b.cleanliness, 4),
            close(a.noise, b.noise, 4),
            close(a.quiet_study, b.quiet_study, 4),
            close(a.guests, b.guests, 4),
            float(smoking),
            self._budget_overlap(a, b),
            float(a.chores == b.chores),
            float(a.conflict == b.conflict),
        ])

    @staticmethod
    def _budget_overlap(a, b) -> float:
        shared = min(a.budget_max, b.budget_max) - max(a.budget_min, b.budget_min)
        if shared < 0:
            return 0.0
        narrower = min(a.budget_max - a.budget_min, b.budget_max - b.budget_min)
        return 1.0 if narrower == 0 else shared / narrower
