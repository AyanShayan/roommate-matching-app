"""RuleBasedScorer: the transparent baseline. Fixed weights, no training."""
import numpy as np


class RuleBasedScorer:
    VERSION = "rules-1"
    # Order follows PairFeatureBuilder.NAMES. Sleep, cleanliness, noise and guests weigh
    # more because interviews P1, P2, P4 and P5 named them as sources of conflict.
    WEIGHTS = np.array([2, 1, 2, 2, 1, 2, 1, 1, 1, 1], dtype=float)

    def score(self, features: np.ndarray) -> np.ndarray:
        return np.atleast_2d(features) @ self.WEIGHTS / self.WEIGHTS.sum()
