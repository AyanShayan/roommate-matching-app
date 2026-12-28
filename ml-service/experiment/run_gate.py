"""Run the Sketch 4 experiment on two CSV files and save the model with its gate status.

Usage: python -m experiment.run_gate --answers A.csv --decisions D.csv --trained-on real
"""
import argparse
from datetime import date
from pathlib import Path

from app.compatibility_model import CompatibilityModel
from experiment.evaluation_gate import evaluate
from experiment.pair_dataset import PairDataset

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--answers", type=Path, required=True)
    p.add_argument("--decisions", type=Path, required=True)
    p.add_argument("--trained-on", choices=["real", "synthetic"], required=True)
    p.add_argument("--margin", type=float, default=0.05)
    p.add_argument("--save", type=Path, default=Path("model.joblib"))
    args = p.parse_args()

    data = PairDataset.from_csv(args.answers, args.decisions)
    result = evaluate(data, args.margin)
    model = CompatibilityModel(
        CompatibilityModel.new_pipeline().fit(data.X, data.y),
        version=f"logreg-{args.trained_on}-{date.today():%Y%m%d}",
        trained_on=args.trained_on, gate_passed=result.passed)
    model.save(args.save)

    print(f"Labeled pairs:      {result.pairs} ({int(data.y.sum())} mutual yes)")
    print(f"F1 model:           {result.f1_model:.3f}")
    print(f"F1 rules:           {result.f1_rules:.3f}")
    print(f"F1 majority class:  {result.f1_majority:.3f}")
    print(f"Gate (margin {args.margin:.2f}): {'PASSED' if result.passed else 'FAILED'}")
    print(f"Used for ranking:   {'yes' if model.approved else 'no, the service keeps the rules'}")
    if args.trained_on == "synthetic":
        print("SYNTHETIC DATA: this result says nothing about real students.")
