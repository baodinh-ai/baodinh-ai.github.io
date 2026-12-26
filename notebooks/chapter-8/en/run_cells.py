"""python run_cells.py <name> [cell...]: run <name>.py cell by cell and save what each cell prints to results/<name>.json"""
import contextlib, io, json, os, re, sys, time, traceback, warnings
warnings.filterwarnings("ignore"); ten, chon = sys.argv[1], sys.argv[2:]; sys.path.insert(0, os.getcwd()); os.makedirs("results", exist_ok=True)
class Hai(io.StringIO):
    def write(s, x): sys.__stdout__.write(x); sys.__stdout__.flush(); return super().write(x)
f = f"results/{ten}.json"; kq = json.load(open(f)) if chon and os.path.exists(f) else {}; ns = {"__name__": "__main__"}
for c in re.split(r"^# %% ", open(f"{ten}.py").read(), flags=re.M)[1:]:
    n, code = c.split("\n", 1); n = n.split()[0]
    if chon and n not in chon: continue
    b = Hai(); t = time.time(); sys.__stdout__.write(f"\n##### {n}\n")
    try:
        with contextlib.redirect_stdout(b): exec(compile(code, n, "exec"), ns)
    except Exception: traceback.print_exc(); break
    kq[n] = {"out": b.getvalue(), "s": round(time.time() - t, 1)}; json.dump(kq, open(f, "w"), ensure_ascii=False, indent=1)
