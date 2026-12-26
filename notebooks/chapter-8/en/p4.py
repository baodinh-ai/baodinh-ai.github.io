# %% bang
import json
from tasks import SIX, correct

def read(name):
    runs = [json.loads(line)
            for line in open(f"results/{name}.jsonl")]
    return [r for r in runs if r["task"] in SIX]

def tokens(runs):              # tokens the model had to write
    return sum(c["completion_tokens"]
               for r in runs for c in r["cost"]) / len(runs)

def table(name, label):
    runs = read(name)
    each = [sum(correct(t, r["messages"]) for r in runs
                if r["task"] == t) for t in SIX]
    print(f"{label:22s} {sum(each):2d}/18  {each}"
          f"  {tokens(runs):5.0f} tokens")

print(f"{'':22s} right  by task: 3 4 6 7 9 11")
for name, label in [("base", "original"),
                    ("base_again", "original, second run"),
                    ("sample", "with a sample result"),
                    ("hints", "errors with a fix"),
                    ("code", "a single tool"),
                    ("edit", "plus edit_and_run"),
                    ("end", "search says the end")]:
    table(name, label)
# %% eight
for name, label in [("base_8", "original"),
                    ("hints_8", "errors with a fix"),
                    ("forgiving_8", "takes the line")]:
    runs = [json.loads(line)
            for line in open(f"results/{name}.jsonl")]
    out = sum(len(r["cost"]) == 12 for r in runs)
    right = sum(correct(8, r["messages"]) for r in runs)
    print(f"{label:17s} {right}/10 right, "
          f"{out}/10 ran out of steps")
