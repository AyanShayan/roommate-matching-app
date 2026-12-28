# ML Service

Scores how compatible one student is with each candidate. It is the proof of concept of PA2 (`docs/pa2/F-proof-of-concept.md`). Needs Python 3.12 or newer.

## Install and test

```
cd ml-service
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -m pytest
```

Expected: `14 passed`. One deprecation warning about `httpx` is harmless.

## Start the service

```
uvicorn app.prediction_api:app --port 8000
```

Open http://127.0.0.1:8000/docs to send a request. Without an approved model file the response says `"method": "rules"`.

## Run the experiment on real pairs

1. Put `answers.csv` and `decisions.csv` into `data/real/`. Git ignores this folder: never commit answers of students. The columns are the same as in `data/synthetic/`.
2. Run:

```
python -m experiment.run_gate --answers data/real/answers.csv --decisions data/real/decisions.csv --trained-on real
```

The command prints F1 of the model and of both baselines and writes `model.joblib`. The service uses this model only if the gate has passed.

`--trained-on` is a statement by the person who runs the command. Use `real` only for answers of real students.

## Other commands

| Command | Purpose |
|---|---|
| `python -m experiment.run_design_check --runs 300` | How reliable the experiment is (synthetic data, about 3 minutes) |
| `python -m experiment.make_sample_csv` | Writes the synthetic sample files again |
| `python -m experiment.measure_latency` | Response time of a running service |

Data in `data/synthetic/` are random and describe no real person.
