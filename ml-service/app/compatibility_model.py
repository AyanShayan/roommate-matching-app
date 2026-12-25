"""CompatibilityModel: the trained scikit-learn model with its version and gate status."""
from dataclasses import dataclass
from pathlib import Path

import joblib
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.preprocessing import StandardScaler


@dataclass
class CompatibilityModel:
    pipeline: Pipeline
    version: str
    trained_on: str       # "real" or "synthetic"
    gate_passed: bool     # result of the evaluation gate (ADR-2)

    @staticmethod
    def new_pipeline() -> Pipeline:
        return make_pipeline(StandardScaler(), LogisticRegression(class_weight="balanced"))

    @property
    def approved(self) -> bool:
        """Only a model that beat the baselines on real labels may rank real students."""
        return self.gate_passed and self.trained_on == "real"

    def score(self, features: np.ndarray) -> np.ndarray:
        return self.pipeline.predict_proba(np.atleast_2d(features))[:, 1]

    def save(self, path: Path) -> None:
        joblib.dump(self, path)

    @staticmethod
    def load(path: Path) -> "CompatibilityModel":
        model = joblib.load(path)  # only ever load files that this project produced
        if not isinstance(model, CompatibilityModel):
            raise ValueError("not a CompatibilityModel file")
        return model
