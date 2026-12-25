"""PredictionApi: the internal HTTP interface of the ML Service.

Called only by the RecommendationModule of the Backend API.
Start: uvicorn app.prediction_api:app --port 8000
"""
import logging
import os
from pathlib import Path
from typing import Literal

import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from app.compatibility_model import CompatibilityModel
from app.pair_feature_builder import PairFeatureBuilder
from app.rule_based_scorer import RuleBasedScorer
from app.student_answers import StudentAnswers

log = logging.getLogger("ml-service")


class Candidate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    candidate_ref: str = Field(min_length=1, max_length=64)
    answers: StudentAnswers


class PredictionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    student: StudentAnswers
    candidates: list[Candidate] = Field(min_length=1, max_length=500)


class Result(BaseModel):
    candidate_ref: str
    compatibility_score: float = Field(ge=0, le=1)


class PredictionResponse(BaseModel):
    method: Literal["model", "rules"]
    model_version: str
    results: list[Result]


def create_app(model_path: Path) -> FastAPI:
    app = FastAPI(title="RoommateMatch ML Service")
    builder, rules = PairFeatureBuilder(), RuleBasedScorer()

    def choose_scorer():
        """ADR-2: an approved model if there is one, otherwise the rules, always labeled."""
        if not model_path.exists():
            return "rules", rules.VERSION, rules
        model = CompatibilityModel.load(model_path)
        if not model.approved:
            return "rules", rules.VERSION, rules
        return "model", model.version, model

    @app.post("/predict-compatibility", response_model=PredictionResponse)
    def predict_compatibility(request: PredictionRequest):
        try:
            method, version, scorer = choose_scorer()
            features = np.array([builder.build(request.student, c.answers)
                                 for c in request.candidates])
            scores = scorer.score(features)
        except Exception as error:  # a damaged model file must never produce a score
            log.error("prediction failed: %s", type(error).__name__)
            raise HTTPException(503, "Compatibility scores are unavailable")
        # Equal scores are ordered by reference, so the order is reproducible.
        ranked = sorted(zip(request.candidates, scores),
                        key=lambda item: (-item[1], item[0].candidate_ref))
        return PredictionResponse(method=method, model_version=version, results=[
            Result(candidate_ref=c.candidate_ref, compatibility_score=float(s))
            for c, s in ranked])

    return app


app = create_app(Path(os.environ.get("MODEL_PATH", "model.joblib")))
