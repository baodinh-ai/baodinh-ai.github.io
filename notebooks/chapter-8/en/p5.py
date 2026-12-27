# %% bang
import json
from tasks import TASKS, correct, unsourced

def table(name, label):
    runs = [json.loads(line)
            for line in open(f"results/{name}.jsonl")]
    good = [r for r in runs
            if correct(r["task"], r["messages"])]
    sourced = sum(not unsourced(r["messages"]) for r in good)
    cost = [c for r in runs for c in r["cost"]]
    n = len(runs)
    written = sum(c["completion_tokens"] for c in cost) / n
    each = "".join(
        str(sum(r["task"] == t for r in good)) for t in TASKS)
    print(f"{label:18s} {len(good):2d}/36  {sourced:7d}"
          f"  {len(cost) / n:5.1f}  {written:6.0f}  {each}")

print(f"{'':18s} right  sourced  steps  tokens  tasks 1–12")
for name, label in [("base", "step by step"),
                    ("base_again", "same, second run"),
                    ("in_words", "plan in words"),
                    ("in_code", "plan as code"),
                    ("checked", "checked by code"),
                    ("fixed", "fixed steps")]:
    table(name, label)
