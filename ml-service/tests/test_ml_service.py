"""Initial tests of the ML Service. The IDs match docs/pa2/A-srs.md."""
import numpy as np
import pytest
from fastapi.testclient import TestClient
from sklearn.model_selection import LeaveOneGroupOut

from app.compatibility_model import CompatibilityModel
from app.pair_feature_builder import PairFeatureBuilder
from app.prediction_api import create_app
from experiment.evaluation_gate import GateResult
from experiment.pair_dataset import PairDataset
from experiment.synthetic_students import make_dataset, random_answers


@pytest.fixture
def body():
    rng = np.random.default_rng(7)
    return {"student": random_answers(rng).model_dump(mode="json"),
            "candidates": [{"candidate_ref": f"c{i}",
                            "answers": random_answers(rng).model_dump(mode="json")}
                           for i in range(5)]}


def saved_model(path, trained_on, gate_passed):
    data = make_dataset("differs_from_rules", 3, np.random.default_rng(3))
    CompatibilityModel(CompatibilityModel.new_pipeline().fit(data.X, data.y),
                       "logreg-test", trained_on, gate_passed).save(path)


def post(path, body):
    return TestClient(create_app(path)).post("/predict-compatibility", json=body)


def test_ft10_approved_model_scores_every_candidate(tmp_path, body):
    saved_model(tmp_path / "m.joblib", "real", True)
    answer = post(tmp_path / "m.joblib", body).json()
    assert (answer["method"], answer["model_version"]) == ("model", "logreg-test")
    assert {r["candidate_ref"] for r in answer["results"]} == {f"c{i}" for i in range(5)}
    assert all(0 <= r["compatibility_score"] <= 1 for r in answer["results"])


@pytest.mark.parametrize("change", [
    {"cleanliness": 9}, {"cleanliness": None}, {"chores": "robot"},
    {"budget_min": 200000, "budget_max": 1000}, {"email": "a@b.kz"},
])
def test_ft11_invalid_answers_are_rejected_without_a_score(tmp_path, body, change):
    body["student"].update(change)
    response = post(tmp_path / "none", body)
    assert response.status_code == 422
    assert "compatibility_score" not in response.text


def test_ft12_ranking_is_sorted_and_reproducible(tmp_path, body):
    first = post(tmp_path / "none", body).json()
    body["candidates"].reverse()
    assert post(tmp_path / "none", body).json() == first
    scores = [r["compatibility_score"] for r in first["results"]]
    assert scores == sorted(scores, reverse=True)


def test_ft18_damaged_model_gives_503_and_no_score(tmp_path, body):
    (tmp_path / "m.joblib").write_bytes(b"damaged")
    response = post(tmp_path / "m.joblib", body)
    assert response.status_code == 503
    assert "compatibility_score" not in response.text


@pytest.mark.parametrize("trained_on, gate_passed", [("synthetic", True), ("real", False)])
def test_ml01_unapproved_model_is_never_used(tmp_path, body, trained_on, gate_passed):
    saved_model(tmp_path / "m.joblib", trained_on, gate_passed)
    assert post(tmp_path / "m.joblib", body).json()["method"] == "rules"


def test_ml02_features_are_symmetric():
    rng, build = np.random.default_rng(5), PairFeatureBuilder().build
    for _ in range(200):
        a, b = random_answers(rng), random_answers(rng)
        assert np.array_equal(build(a, b), build(b, a))
        assert np.all((build(a, b) >= 0) & (build(a, b) <= 1))


def test_ml03_no_student_is_in_both_training_and_test():
    data = make_dataset("no_signal", 3, np.random.default_rng(1))
    assert len(data.y) == 135
    for train, test in LeaveOneGroupOut().split(data.X, data.y, data.groups):
        train_students = {s for i in train for s in data.pairs[i]}
        test_students = {s for i in test for s in data.pairs[i]}
        assert not train_students & test_students


def test_ml04_label_needs_two_yes_answers():
    rng = np.random.default_rng(2)
    students = {s: random_answers(rng) for s in "abc"}
    decisions = {("a", "b"): True, ("b", "a"): True, ("a", "c"): True, ("c", "a"): False,
                 ("b", "c"): True}   # c never rated b, so this pair must be left out
    data = PairDataset.build(students, dict.fromkeys("abc", "g1"), decisions)
    assert dict(zip(data.pairs, data.y.tolist())) == {("a", "b"): 1, ("a", "c"): 0}


def test_ml05_gate_needs_enough_pairs_and_the_margin():
    assert GateResult(135, 0.80, 0.70, 0.10, 0.05).passed
    assert not GateResult(135, 0.73, 0.70, 0.10, 0.05).passed
    assert not GateResult(99, 0.80, 0.70, 0.10, 0.05).passed
