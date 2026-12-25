"""How often would the Sketch 4 experiment give the right answer? (synthetic data)

Usage: python -m experiment.run_design_check [--runs 300]
"""
import argparse
import csv
from pathlib import Path

import numpy as np

from experiment.evaluation_gate import evaluate
from experiment.synthetic_students import TRUE_WEIGHTS, make_dataset

MARGINS = (0.0, 0.05, 0.10)


def average(values) -> float:
    return round(float(np.mean(list(values))), 3)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--runs", type=int, default=300)
    runs = parser.parse_args().runs
    rows = []
    for scenario in TRUE_WEIGHTS:
        for n_groups in (3, 6, 9):
            rng = np.random.default_rng(2026)
            results = [evaluate(make_dataset(scenario, n_groups, rng)) for _ in range(runs)]
            row = {"scenario": scenario, "students": n_groups * 10, "pairs": results[0].pairs,
                   "f1_model": average(r.f1_model for r in results),
                   "f1_rules": average(r.f1_rules for r in results),
                   "f1_majority": average(r.f1_majority for r in results)}
            for m in MARGINS:
                for r in results:
                    r.margin = m
                row[f"pass_rate_margin_{m:.2f}"] = average(r.passed for r in results)
            rows.append(row)
            print(row, flush=True)
    out = Path(__file__).parent.parent / "results" / "design_check.csv"
    with open(out, "w", newline="") as f:
        writer = csv.DictWriter(f, rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)
    print("Saved", out)
