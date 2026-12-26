"""python truth.py <n>: check every claim with n new seeds, write truth.json"""
import json, os, sys, warnings
os.environ["OMP_NUM_THREADS"] = "1"; warnings.filterwarnings("ignore")
from concurrent.futures import ProcessPoolExecutor
from claims import CLAIMS, check
def f(c):
    warnings.filterwarnings("ignore")
    try: return c, check(*c)
    except Exception as e: return c, repr(e)[:150]
FIRST = {"pick": 2, "rounds": 0, "flipped": 0, "plusplus": 0, "groups": 0, "network": 0, "longer": 0}
if __name__ == "__main__":
    n = int(sys.argv[1]); jobs = [(t, FIRST.get(t, 42)) for t in CLAIMS] + [(t, s) for s in range(100, 100 + n) for t in CLAIMS]
    with ProcessPoolExecutor() as p: r = dict(p.map(f, jobs, chunksize=2))
    for t in CLAIMS: print(t, "original", r[t, FIRST.get(t, 42)], "| holds", sum(r[t, s] is True for s in range(100, 100 + n)), "/", n, [v for (a, _), v in r.items() if a == t and not isinstance(v, bool)][:1])
    json.dump([[*k, v] for k, v in r.items()], open("truth.json", "w"))
