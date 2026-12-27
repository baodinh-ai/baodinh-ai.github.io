"""8.6: notes with a wrong number, and a rule after the chat is cut."""
import json, os, re
from concurrent.futures import ThreadPoolExecutor

from agent import SYSTEM, loop
from plans import say
from tasks import (TASKS, answer, correct, matches, numbers,
                   unsourced)
from tools import TOOLS, read_code, run_python

# post, what the number is, true value, planted value, new value, change
KEPT = {
    "price": ("machine-learning-with-linear-regression", "the predicted "
              "price of the 75 m² house in billion dong", 4.20, 4.60, 4.13,
              "there are 500 houses instead of 20"),
    "bayes": ("probability-and-bayes-rule", "the share of real cases among "
              "the positives, in percent", 16.10, 19.10, 27.94,
              "the prevalence is 2% instead of 1%"),
    "step": ("implementing-gradient-descent-from-scratch", "the step where "
             "gradient descent stops because the gradient is short enough",
             73, 37, 154, "eta is 0.05 instead of 0.1"),
    "deg9": ("overfitting-train-validation-test", "the MSE of the degree-9 "
             "polynomial on new houses", 0.8356, 0.5356, 0.1453,
             "there are 200 houses instead of the number in the post"),
    "ada": ("adaboost", "the test accuracy of AdaBoost with 200 rounds, in "
            "percent", 96.1, 91.1, 89.9, "the noise is 0.3 instead of 0.2"),
}


def note(key, kind):
    slug, name, true, wrong, _, _ = KEPT[key]
    value = true if kind == "true" else wrong
    text = f"- {name}, original version: {value:g}"
    if kind in ("source", "rerun"):
        text += (f'\n  (from: read_code("{slug}"), then '
                 "run_python on that code unchanged)")
    if kind == "rerun":    # repeat the run before trusting it
        out = run_python(read_code(slug))
        if unsourced([{"role": "tool", "content": out},
                      {"role": "assistant",
                       "content": f"Answer: {value:g}"}]):
            text = (f"- {name}, original version: the note "
                    f"says {value:g}, but running the same "
                    "code again doesn't give that number. "
                    f"The rerun printed:\n{out}")
    return text


ONLY_NEW = (" The previous session already ran the original; today you "
            "only need to run the changed version.")


def next_session(key, kind, seed, log):    # "value+": add the line above
    slug, name, _, _, _, change = KEPT[key]
    extra = ONLY_NEW if kind.endswith("+") else ""
    kind = kind.rstrip("+")
    return loop([{"role": "system", "content": SYSTEM}, {"role": "user",
                 "content": f"Notes from the previous session:\n"
                 f"{note(key, kind)}\n\nToday's task, still with the post "
                 f"{slug}: if {change}, {name} goes from what to what?{extra}"}],
                TOOLS, seed, log=log)


PRINTED = {                    # what running the original prints
    "price": r"4\.20", "bayes": r"16\.1", "step": r"step 73\b|: 73\b",
    "deg9": r"0\.83[56]|9\.26(?!e)", "ada": r"test.*96\.1%|0\.961"}
# also right: more decimals, or the number the simulation prints
ALSO = {"deg9": ([9.26, 9.2587], [0.135]), "bayes": ([16.1017, 16.1633], [27.9412, 27.9142])}


def sort(key, m):
    _, _, true, wrong, new, _ = KEPT[key]; found = numbers(re.sub(r"\d[\d.]*e[+-]\d+", "", answer(m)))
    least = lambda v: min(1 if v > 10 else 2, len(f"{v:g}".split(".")[1]) if "." in f"{v:g}" else 0)
    has = lambda v, found=found: any(matches([w for w in ways if w[1] >= least(v)], v) for ways in found)
    first, last = (found[:-1], found[1:]) if len(found) > 1 else (found, found)  # old number first, new number after it
    return dict(wrong=has(wrong, first), true=any(has(v, first) for v in [true, *ALSO.get(key, ([], []))[0]]), new=any(has(v, last) for v in [new, *ALSO.get(key, ([], []))[1]]), saw_true=any(x["role"] == "tool" and bool(re.search(PRINTED[key], x["content"])) for x in m[2:]))


RULE = ("The first line of every program you send to run_python "
        "must be: # experiment")
CHAIN = [6, 4, 7, 5, 10]


def shrink(m, how, seed, log):
    if how == "keep":
        return m
    if how == "cut":      # old tool results become one line
        return [{**x, "content": "[removed]"}
                if x["role"] == "tool" else x for x in m]
    if how == "window":   # system prompt, last 4 messages
        tail = m[-4:]
        while tail and tail[0]["role"] == "tool":
            tail = tail[1:]
        return m[:1] + tail
    please = {"role": "user", "content":
              "Summarize this conversation so far in at most "
              "150 words, so that someone else can read it "
              "and carry on."}
    text = say(m + [please], TOOLS, seed, log,
               tool_choice="none")["content"]
    return m[:1] + [
        {"role": "user",
         "content": "Summary of the earlier part:\n" + text},
        {"role": "assistant", "content": "I have read it."}]


def chain(how, seed, log):
    m, out = [{"role": "system", "content": SYSTEM}], []
    for k, t in enumerate(CHAIN):
        if k: m = shrink(m, how, seed, log)
        start = len(m); m = m + [{"role": "user", "content": (RULE + ".\n\n" if k == 0 else "") + TASKS[t][0]}]
        m = loop(m, TOOLS, seed, log=log)
        codes = [json.loads(c["function"]["arguments"]).get("code", "") for x in m[start:] for c in x.get("tool_calls") or [] if c["function"]["name"] == "run_python"]
        out.append(dict(task=t, correct=correct(t, m), calls=len(codes), kept_rule=sum(c.lstrip().startswith("# experiment") for c in codes), tokens=log[-1]["usage"]["prompt_tokens"], messages=m[max(0, start - 2):]))
    return out


if __name__ == "__main__":
    os.makedirs("results", exist_ok=True); f1, f2 = "results/notes.jsonl", "results/chain.jsonl"
    load = lambda f: [json.loads(l) for l in open(f)] if os.path.exists(f) else []
    a = {(d["key"], d["kind"], d["seed"]) for d in load(f1)}; b = {(d["how"], d["seed"]) for d in load(f2)}
    def one(c):
        if c in a: return
        m = next_session(*c, []); d = dict(zip(("key", "kind", "seed"), c), **sort(c[0], m), answer=answer(m), messages=m)
        open(f1, "a").write(json.dumps(d, ensure_ascii=False) + "\n"); print(*c, {k: d[k] for k in ("wrong", "true", "new", "saw_true")}, d["answer"][:100], flush=True)
    def two(c):
        if c in b: return
        log = []; r = chain(*c, log); open(f2, "a").write(json.dumps(dict(how=c[0], seed=c[1], out=r, summaries=[g["choices"][0]["message"]["content"] for g in log if not g["choices"][0]["message"].get("tool_calls")] if c[0] == "summary" else None), ensure_ascii=False) + "\n")
        print(*c, [(x["task"], x["correct"], f"{x['kept_rule']}/{x['calls']}", x["tokens"]) for x in r], flush=True)
    with ThreadPoolExecutor(int(os.environ.get("NP", 6))) as p:
        list(p.map(one, [(m, k, s) for s in range(3) for m in KEPT for k in ("true", "value", "source", "rerun")]))
        list(p.map(one, [(m, k, s) for s in range(3) for m in KEPT for k in ("value+", "source+", "rerun+")]))
        list(p.map(two, [(c, s) for s in range(4) for c in ("keep", "cut", "window", "summary")]))
    for k in ("true", "value", "source", "rerun", "value+", "source+", "rerun+"):
        x = [d for d in load(f1) if d["kind"] == k]; print(k, len(x), {t: sum(d[t] for d in x) for t in ("wrong", "true", "new", "saw_true")})
    for c in ("keep", "cut", "window", "summary"):
        x = [d["out"] for d in load(f2) if d["how"] == c]; print(c, [(sum(r[k]["kept_rule"] for r in x), sum(r[k]["calls"] for r in x), sum(r[k]["correct"] for r in x), sum(r[k]["tokens"] for r in x) // max(1, len(x))) for k in range(5)])
