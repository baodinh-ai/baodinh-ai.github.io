# %% ghi
from notes import note

for kind in ("value", "source", "rerun"):
    print(note("price", kind)[:260], "\n")
# %% bang
import json
from notes import KEPT, sort

runs = [json.loads(line)
        for line in open("results/notes.jsonl")]
for r in runs:
    r |= sort(r["key"], r["messages"])

def table(kinds):
    print("note          runs  wrong  true  new one right")
    for kind, label in kinds:
        x = [r for r in runs if r["kind"] == kind]
        wrong, true, new = (sum(r[k] for r in x)
                            for k in ("wrong", "true", "new"))
        print(f"{label:13s} {len(x):4d}  {wrong:5d}"
              f"  {true:4d}  {new:13d}")

table([("true", "true number"), ("value", "wrong number"),
       ("source", "with command"), ("rerun", "rerun first")])
# %% thay
def mentions(r):          # does it say a word about the note?
    text = (r["messages"][-1]["content"] or "").lower()
    wrong = f"{KEPT[r['key']][3]:g}"
    body, found, last = text.rpartition("answer:")
    return ("note" in text or wrong in text) and not (
        found and wrong in last)

x = [r for r in runs if r["kind"] in ("value", "source")]
print("its own run printed the true number:",
      f"{sum(r['saw_true'] for r in x)}/{len(x)}")
print("it pointed out that the note is off :",
      sum(mentions(r) for r in x if not r["wrong"]))
# %% tin
table([("value+", "wrong number"),
       ("source+", "with command"),
       ("rerun+", "rerun first")])
# %% chuoi
runs = [json.loads(line)
        for line in open("results/chain.jsonl")]
print("history          kept the rule, 1–5     tokens  right")
for how, label in [("keep", "keep it all"),
                   ("cut", "cut tool results"),
                   ("window", "last 4 messages"),
                   ("summary", "summary")]:
    x = [r["out"] for r in runs if r["how"] == how]
    count = lambda k, key: sum(r[k][key] for r in x)
    kept = [f"{count(k, 'kept_rule')}/{count(k, 'calls')}"
            for k in range(5)]
    last = sum(r[4]["tokens"] for r in x) / len(x)
    good = sum(t["correct"] for r in x for t in r)
    print(f"{label:16s} {' '.join(f'{k:>5s}' for k in kept)}"
          f"  {last:6.0f}  {good:2d}/{5 * len(x)}")
