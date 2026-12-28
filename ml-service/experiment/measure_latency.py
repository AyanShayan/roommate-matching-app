"""Time 100 requests with 100 candidates each against a running ML Service."""
import sys
import time

import httpx
import numpy as np

from experiment.synthetic_students import random_answers

if __name__ == "__main__":
    url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000"
    rng = np.random.default_rng(1)
    body = {"student": random_answers(rng).model_dump(mode="json"),
            "candidates": [{"candidate_ref": f"c{i}",
                            "answers": random_answers(rng).model_dump(mode="json")}
                           for i in range(100)]}
    times = []
    with httpx.Client() as client:
        for _ in range(100):
            start = time.perf_counter()
            client.post(f"{url}/predict-compatibility", json=body).raise_for_status()
            times.append((time.perf_counter() - start) * 1000)
    print(f"p50 {np.percentile(times, 50):.1f} ms, p95 {np.percentile(times, 95):.1f} ms")
