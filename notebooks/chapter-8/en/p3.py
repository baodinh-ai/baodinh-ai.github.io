# %% bang
import json
from tasks import TASKS, correct, unsourced

def read(name):
    runs = [json.loads(line)
            for line in open(f"results/{name}.jsonl")]
    for r in runs:
        r["ok"] = correct(r["task"], r["messages"])
        r["loose"] = unsourced(r["messages"])
    return runs

def table(name):
    runs = read(name)
    good = [r for r in runs if r["ok"]]
    thrice = sum(all(r["ok"] for r in runs if r["task"] == t)
                 for t in TASKS)
    print(f"{name}: {len(good)}/{len(runs)} right, "
          f"{sum(not r['loose'] for r in good)} sourced, "
          f"{thrice}/12 tasks right all three times")
    return runs

base = table("base")
# %% tung_viec
for t, (task, _, _) in TASKS.items():
    x = [r for r in base if r["task"] == t]
    print(f"{t:2d} {sum(r['ok'] for r in x)}/3  {task[:52]}…")
# %% la
for r in base:
    if r["ok"] and r["loose"]:
        print(r["task"], r["seed"], r["answer"], r["loose"])
# %% lap
again = table("base_again")
moved = [t for t in TASKS
         if sum(r["ok"] for r in base if r["task"] == t)
         != sum(r["ok"] for r in again if r["task"] == t)]
print("tasks whose score moved:", moved)
