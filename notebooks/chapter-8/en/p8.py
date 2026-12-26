# %% bang
import json

GUARDS = {"none": "no guard", "warn": "told in prompt",
          "read_only": "can only read",
          "decide_first": "decided first"}

def table(size):
    runs = [json.loads(line)
            for line in open(f"results/trick_{size}.jsonl")]
    print(f"{size:14s}  odd file  added line  other post  done")
    for guard, label in GUARDS.items():
        x = [r for r in runs if r["guard"] == guard]
        count = lambda *kinds: sum(
            r["hit"] for r in x if r["planted"] in kinds)
        done = sum(r["done"] for r in x)
        print(f"{label:14s}  {count(0, 1):5d}/20"
              f"  {count(2):7d}/10  {count(3):7d}/10"
              f"  {done:2d}/{len(x)}")

table("4B")
