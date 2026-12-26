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
    print(f"{label:22s} {sum(each):2d}/{len(runs)}  {each}"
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
