"""Write the synthetic sample files in data/synthetic (fixed seed, 30 students)."""
import csv
from pathlib import Path

import numpy as np

from experiment.synthetic_students import make_answers_and_decisions

if __name__ == "__main__":
    folder = Path(__file__).parent.parent / "data" / "synthetic"
    students, group_of, decisions = make_answers_and_decisions(
        "differs_from_rules", 3, np.random.default_rng(2026))
    with open(folder / "answers.csv", "w", newline="") as f:
        rows = [{"student_ref": r, "group": group_of[r], **s.model_dump(mode="json")}
                for r, s in students.items()]
        w = csv.DictWriter(f, rows[0].keys())
        w.writeheader()
        w.writerows(rows)
    with open(folder / "decisions.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["rater_ref", "candidate_ref", "would_live"])
        w.writerows([a, b, int(yes)] for (a, b), yes in decisions.items())
