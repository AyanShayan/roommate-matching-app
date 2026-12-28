"""PairDataset: builds labeled pairs from the two CSV files of the Sketch 4 experiment.

answers.csv    student_ref, group, and the twelve StudentAnswers columns
decisions.csv  rater_ref, candidate_ref, would_live (1 = yes, 0 = no)
"""
import csv
from dataclasses import dataclass
from itertools import combinations
from pathlib import Path

import numpy as np

from app.pair_feature_builder import PairFeatureBuilder
from app.student_answers import StudentAnswers


@dataclass
class PairDataset:
    X: np.ndarray
    y: np.ndarray
    groups: np.ndarray
    pairs: list

    @staticmethod
    def build(students: dict, group_of: dict, decisions: dict) -> "PairDataset":
        """A pair counts only if both students answered; label 1 needs two yes answers."""
        builder = PairFeatureBuilder()
        X, y, groups, pairs = [], [], [], []
        for a, b in combinations(sorted(students), 2):
            if group_of[a] != group_of[b]:
                continue
            if (a, b) not in decisions or (b, a) not in decisions:
                continue
            X.append(builder.build(students[a], students[b]))
            y.append(int(decisions[a, b] and decisions[b, a]))
            groups.append(group_of[a])
            pairs.append((a, b))
        return PairDataset(np.array(X), np.array(y), np.array(groups), pairs)

    @staticmethod
    def from_csv(answers: Path, decisions: Path) -> "PairDataset":
        students, group_of = {}, {}
        with open(answers, newline="", encoding="utf-8") as f:
            for row in csv.DictReader(f):
                ref = row.pop("student_ref")
                group_of[ref] = row.pop("group")
                students[ref] = StudentAnswers(**row)
        with open(decisions, newline="", encoding="utf-8") as f:
            decided = {}
            for r in csv.DictReader(f):
                if r["would_live"] not in ("0", "1"):
                    raise ValueError("would_live must be 0 or 1")
                decided[r["rater_ref"], r["candidate_ref"]] = r["would_live"] == "1"
        return PairDataset.build(students, group_of, decided)
