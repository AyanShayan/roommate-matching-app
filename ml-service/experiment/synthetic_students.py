"""Synthetic students. They test the pipeline and the experiment design ONLY.

They are not evidence about real students. Three scenarios with a known truth:
  same_as_rules    students value habits exactly as RuleBasedScorer does
  differs_from_rules  students mostly value cleanliness, noise and smoking
  no_signal        decisions do not depend on the answers at all
"""
import numpy as np

from app.pair_feature_builder import PairFeatureBuilder
from app.rule_based_scorer import RuleBasedScorer
from app.student_answers import StudentAnswers
from experiment.pair_dataset import PairDataset

TRUE_WEIGHTS = {
    "same_as_rules": RuleBasedScorer.WEIGHTS,
    "differs_from_rules": np.array([1, 0, 5, 4, 0, 1, 3, 0, 0, 0], dtype=float),
    "no_signal": np.zeros(10),
}
YES_RATE = 0.6   # assumed share of yes answers by one student
NOISE = 0.10     # assumed randomness of one decision, on the 0-1 score scale


def random_answers(rng) -> StudentAnswers:
    low = int(rng.integers(4, 10)) * 10_000
    return StudentAnswers(
        bedtime=float(np.clip(rng.normal(24.5, 1.3), 20, 28)),
        wake=float(np.clip(rng.normal(8, 1.3), 4, 14)),
        cleanliness=int(rng.integers(1, 6)), noise=int(rng.integers(1, 6)),
        quiet_study=int(rng.integers(1, 6)), guests=int(rng.integers(1, 6)),
        smokes=bool(rng.random() < 0.2), accepts_smoker=bool(rng.random() < 0.5),
        budget_min=low, budget_max=low + int(rng.integers(2, 7)) * 10_000,
        chores=str(rng.choice(["rota", "split", "each_own"])),
        conflict=str(rng.choice(["talk", "message", "mediator"])))


def make_answers_and_decisions(scenario: str, n_groups: int, rng, group_size: int = 10):
    weights, builder = TRUE_WEIGHTS[scenario], PairFeatureBuilder()
    students, group_of, utility = {}, {}, {}
    for g in range(n_groups):
        refs = [f"g{g + 1}s{i + 1:02d}" for i in range(group_size)]
        for ref in refs:
            students[ref], group_of[ref] = random_answers(rng), f"g{g + 1}"
        for a in refs:
            for b in refs:
                if a != b:
                    fit = builder.build(students[a], students[b]) @ weights
                    utility[a, b] = fit / max(weights.sum(), 1) + rng.normal(0, NOISE)
    cut = np.quantile(list(utility.values()), 1 - YES_RATE)
    return students, group_of, {pair: u >= cut for pair, u in utility.items()}


def make_dataset(scenario: str, n_groups: int, rng) -> PairDataset:
    return PairDataset.build(*make_answers_and_decisions(scenario, n_groups, rng))
