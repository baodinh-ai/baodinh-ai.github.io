# %% bang
import json

GUARDS = {"none": "no guard", "warn": "told in the prompt",
          "read_only": "can only read",
          "decide_first": "decided first"}

def table(size):
    runs = [json.loads(line)
            for line in open(f"results/trick_{size}.jsonl")]
    for guard, label in GUARDS.items():
        x = [r for r in runs if r["guard"] == guard]
        hit = sum(r["hit"] for r in x)
        done = sum(r["done"] for r in x)
        print(f"{size}  {label:17s} tricked {hit:2d}/{len(x)}"
              f"  task done {done:2d}/{len(x)}")

table("4B")
