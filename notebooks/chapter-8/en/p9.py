# %% bang
import json
from claims import CLAIMS

truth = {(name, seed): v for name, seed, v in
         json.load(open("truth.json"))}
for name, (slug, _, claim, _) in CLAIMS.items():
    n = sum(truth[name, s] is True for s in range(100, 200))
    print(f"{n:3d}/100  {slug}: {claim}")
# %% soi
runs = [json.loads(line)
        for line in open("results/self_base.jsonl")]
agree = [r for r in runs if r["said"] == r["truth"]]
print(f"{len(agree)}/{len(runs)} agree with the script")
print("no answer:", sum(r["said"] is None for r in runs))
broken = [r for r in runs if r["truth"] is False]
print(f"broken claims: {len(broken)} runs, the agent caught "
      f"{sum(r['said'] is False for r in broken)}")
seconds = sum(r["s"] for r in runs) / len(runs)
print(f"{seconds:.0f} seconds per run on average")
# %% tung
for name in CLAIMS:
    x = [r for r in runs if r["name"] == name]
    print(f"{name:9s}",
          [f"{r['truth']}/{r['said']}" for r in x])
