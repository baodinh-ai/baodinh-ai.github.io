# %% mot
from agent import run
from tasks import TASKS

print(TASKS[4][0])
log = []
messages = run(TASKS[4][0], seed=0, log=log)
print("\n" + messages[-1]["content"])
# %% nhat_ky
def show(messages):
    for m in messages[2:]:
        for call in m.get("tool_calls") or []:
            f = call["function"]
            print("call", f["name"], f["arguments"][:46])
        if m["role"] == "tool":
            line = m["content"].strip().split("\n")[0]
            print("  →", line[:56])

show(messages)
# %% chi_phi
def cost(log):
    print("step  prompt  read new  written  read (s)",
          " write (s)")
    for i, r in enumerate(log, 1):
        t = r["timings"]
        print(f"{i:4d}  {t['cache_n'] + t['prompt_n']:6d}"
              f"  {t['prompt_n']:8d}  {t['predicted_n']:7d}"
              f"  {t['prompt_ms'] / 1000:8.2f}"
              f"  {t['predicted_ms'] / 1000:9.1f}")

cost(log)
# %% khong_cache
import agent
from llm import ask

agent.ask = lambda *a, **k: ask(*a, **k, cache_prompt=False)
log_2 = []
again = run(TASKS[4][0], seed=0, log=log_2)
cost(log_2)
agent.ask = ask
#: ẩn
for g in (log, log_2): print(sum(r["timings"]["prompt_ms"] for r in g), sum(r["timings"]["predicted_ms"] for r in g))
# %% nhanh
# the server restarted with --spec-type ngram-simple
log_3 = []
third = run(TASKS[4][0], seed=0, log=log_3)
cost(log_3)
#: ẩn
for g in (log, log_3): print(sum(r["timings"]["prompt_ms"] for r in g), sum(r["timings"]["predicted_ms"] for r in g))
print([t.get("content") == u.get("content") for t, u in zip(messages, third)], len(messages), len(third)); print(third[-1]["content"]); print(log_3[-1]["timings"])
# %% dai
#: ẩn
for v in (10, 12):
    log = []; m = run(TASKS[v][0], seed=0, log=log); show(m); cost(log); print(m[-1]["content"][-300:])
