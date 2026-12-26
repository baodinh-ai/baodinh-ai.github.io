"""python suite.py <name> [task...]: run tasks x 3 seeds in parallel, append to results/<name>.jsonl"""
import json, os, sys, time
from concurrent.futures import ThreadPoolExecutor
from threading import Lock
import agent
from tasks import TASKS, answer, correct, unsourced

lock = Lock()
def suite(name, tasks=None, seeds=(0, 1, 2), how=None, **more):
    f = f"results/{name}.jsonl"; os.makedirs("results", exist_ok=True); tasks = tasks or list(TASKS)
    done = {(d["task"], d["seed"]) for d in map(json.loads, open(f))} if os.path.exists(f) else set()
    def one(c):
        k, s = c; log = []; t = time.time()
        try: m = (how or agent.run)(TASKS[k][0], seed=s, log=log, **more)
        except Exception as e: print("ERROR", k, s, repr(e), flush=True); return
        d = dict(task=k, seed=s, s=round(time.time() - t, 1), correct=correct(k, m), unsourced=unsourced(m), answer=answer(m),
                 cost=[{**r.get("usage", {}), **r.get("timings", {})} for r in log], messages=m)
        with lock:
            open(f, "a").write(json.dumps(d, ensure_ascii=False) + "\n")
            print(f"{name} task {k:2d} seed {s} {'RIGHT' if d['correct'] else 'wrong'} {len(log):2d} steps {d['s']:5.0f}s  {d['answer'][:90]!r} {d['unsourced'] or ''}", flush=True)
    t = time.time()
    with ThreadPoolExecutor(int(os.environ.get("NP", 6))) as p: list(p.map(one, [(k, s) for s in seeds for k in tasks if (k, s) not in done]))
    summary(name); print(f"{time.time() - t:.0f}s", flush=True)
def load(name): return [json.loads(l) for l in open(f"results/{name}.jsonl")]
def summary(name):
    ds = load(name); r = [x for x in ds if x["correct"]]
    print(f"== {name}: {len(r)}/{len(ds)} right, {sum(not x['unsourced'] for x in r)} sourced; " + " ".join(f"{k}:{sum(x['correct'] for x in ds if x['task']==k)}" for k in sorted({x['task'] for x in ds})), flush=True)
if __name__ == "__main__": suite(sys.argv[1], [int(v) for v in sys.argv[2:]] or None)
