"""8.9: the agent reruns claims from the blog with new seeds. python self_check.py <name> <kit>"""
import json, os, re, sys, time
from concurrent.futures import ThreadPoolExecutor
from agent import SYSTEM, loop
from claims import CLAIMS
from new_tools import KITS
from tasks import answer
SYSTEM9 = SYSTEM + '\nThe answer line must be "Answer: true" or "Answer: false", followed by the numbers that show it.'
def question(name, seed):
    slug, old, claim, _ = CLAIMS[name]; line = old.split("\n")[0]
    return f'The post {slug} claims: "{claim}". In the code of that post, change the seed in `{line}` to {seed}, leave everything else as it is, and run it again. Does the claim still hold with the new seed?'
def heard(m):
    a = answer(m).lower().strip("* "); return True if a.startswith("true") else False if a.startswith("false") else None
if __name__ == "__main__":
    truth = {(t, s): v for t, s, v in json.load(open("truth.json"))}; f = f"results/self_{sys.argv[1]}.jsonl"; os.makedirs("results", exist_ok=True)
    done = {(d["name"], d["seed"]) for d in map(json.loads, open(f))} if os.path.exists(f) else set()
    def one(c):
        if c in done: return
        log = []; t = time.time(); m = loop([{"role": "system", "content": SYSTEM9}, {"role": "user", "content": question(*c)}], KITS[sys.argv[2]], c[1], log=log)
        d = dict(name=c[0], seed=c[1], truth=truth[c], said=heard(m), s=round(time.time() - t), answer=answer(m), cost=[{**r["usage"], **r.get("timings", {})} for r in log], messages=m)
        open(f, "a").write(json.dumps(d, ensure_ascii=False) + "\n"); print(*c, "truth", d["truth"], "agent", d["said"], len(log), d["s"], d["answer"][:120], flush=True)
    with ThreadPoolExecutor(int(os.environ.get("NP", 6))) as p: list(p.map(one, [(t, s) for s in (100, 101, 102) for t in CLAIMS]))
    ds = [json.loads(l) for l in open(f)]; x = [d for d in ds if isinstance(d["truth"], bool)]; print("agree", sum(d["said"] == d["truth"] for d in x), "/", len(x), "no answer", sum(d["said"] is None for d in x))
