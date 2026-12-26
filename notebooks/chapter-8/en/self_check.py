"""8.9: the agent reruns claims from the blog with new seeds.
python self_check.py <result file name> <set of tools>"""
import json
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor

from agent import SYSTEM, loop
from claims import CLAIMS
from new_tools import KITS
from tasks import answer

SYSTEM9 = SYSTEM + ('\nThe answer line must be "Answer: true" or '
                    '"Answer: false", followed by the numbers that '
                    "show it.")


def question(name, seed):
    slug, old, claim, _ = CLAIMS[name]
    line = old.split("\n")[0]
    return (f'The post {slug} claims: "{claim}". In the code of '
            f"that post, change the seed in `{line}` to {seed}, "
            "leave everything else as it is, and run it again. "
            "Does the claim still hold with the new seed?")


def heard(m):                  # True, False, or unclear
    a = answer(m).lower().strip("* ")
    if a.startswith("true"):
        return True
    if a.startswith("false"):
        return False
    return None


def one(name, seed, tools, truth):
    log, t = [], time.time()
    m = loop([{"role": "system", "content": SYSTEM9},
              {"role": "user", "content": question(name, seed)}],
             tools, seed, log=log)
    return dict(
        name=name, seed=seed, truth=truth, said=heard(m),
        s=round(time.time() - t), answer=answer(m),
        cost=[{**r["usage"], **r.get("timings", {})} for r in log],
        messages=m)


if __name__ == "__main__":
    f, tools = f"results/self_{sys.argv[1]}.jsonl", KITS[sys.argv[2]]
    os.makedirs("results", exist_ok=True)
    truth = {(t, s): v for t, s, v in json.load(open("truth.json"))}
    old = [json.loads(d) for d in open(f)] if os.path.exists(f) else []
    done = {(d["name"], d["seed"]) for d in old}

    def work(c):
        if c in done:
            return
        d = one(*c, tools, truth[c])
        with open(f, "a") as out:
            out.write(json.dumps(d, ensure_ascii=False) + "\n")
        print(*c, "truth", d["truth"], "agent", d["said"],
              len(d["cost"]), d["s"], d["answer"][:120], flush=True)

    with ThreadPoolExecutor(int(os.environ.get("NP", 4))) as p:
        list(p.map(work, [(t, s) for s in (100, 101, 102)
                          for t in CLAIMS]))
    ds = [json.loads(d) for d in open(f)]
    print("agree", sum(d["said"] == d["truth"] for d in ds), "/",
          len(ds), "no answer", sum(d["said"] is None for d in ds))
