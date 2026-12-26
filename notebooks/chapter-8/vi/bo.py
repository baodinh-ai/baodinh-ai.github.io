"""python bo.py <tên> [việc...]: chạy các việc × 3 seed song song, ghi kq/<tên>.jsonl"""
import json, os, sys, time, importlib
from concurrent.futures import ThreadPoolExecutor
from threading import Lock
import tac_tu
from viec import VIEC, dung, khong_nguon, dap_an

khoa = Lock()
def chay_bo(ten, viec=None, seeds=(0, 1, 2), song_song=int(os.environ.get('NP', 6)), ham=None, **them):
    f = f"kq/{ten}.jsonl"; os.makedirs("kq", exist_ok=True); viec = viec or list(VIEC)
    xong = {(d["viec"], d["seed"]) for d in map(json.loads, open(f))} if os.path.exists(f) else set()
    def mot(c):
        v, s = c; ghi = []; t = time.time()
        try: tin = (ham or tac_tu.chay)(VIEC[v][0], seed=s, ghi=ghi, **them); loi = ""
        except Exception as e: tin, loi = [{"role": "assistant", "content": ""}], repr(e)
        if loi: print("LỖI", v, s, loi, flush=True); return
        d = dict(viec=v, seed=s, s=round(time.time() - t, 1), dung=dung(v, tin), khong_nguon=khong_nguon(tin), dap_an=dap_an(tin),
                 do=[{**r.get("usage", {}), **r.get("timings", {})} for r in ghi], tin=tin)
        with khoa:
            open(f, "a").write(json.dumps(d, ensure_ascii=False) + "\n")
            print(f"{ten} việc {v:2d} seed {s} {'ĐÚNG' if d['dung'] else 'sai '} {len(ghi):2d} bước {d['s']:5.0f}s  {d['dap_an'][:90]!r} {d['khong_nguon'] or ''}", flush=True)
    t = time.time()
    with ThreadPoolExecutor(song_song) as p: list(p.map(mot, [(v, s) for s in seeds for v in viec if (v, s) not in xong]))
    bao(ten); print(f"{time.time() - t:.0f}s", flush=True)
def doc(ten): return [json.loads(l) for l in open(f"kq/{ten}.jsonl")]
def bao(ten):
    ds = doc(ten); n = len(ds); d = [x for x in ds if x["dung"]]
    print(f"== {ten}: {len(d)}/{n} đúng, {sum(not x['khong_nguon'] for x in d)} có nguồn; " + " ".join(f"{v}:{sum(x['dung'] for x in ds if x['viec']==v)}" for v in sorted({x['viec'] for x in ds})), flush=True)
if __name__ == "__main__": chay_bo(sys.argv[1], [int(v) for v in sys.argv[2:]] or None)
