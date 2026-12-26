# %% bang
import json
from viec import VIEC, dung, khong_nguon

def doc(ten):
    ds = [json.loads(d) for d in open(f"kq/{ten}.jsonl")]
    for d in ds:
        d["dat"] = dung(d["viec"], d["tin"])
        d["la"] = khong_nguon(d["tin"])
    return ds

def bang(ten):
    ds = doc(ten)
    dat = [d for d in ds if d["dat"]]
    ba = sum(all(d["dat"] for d in ds if d["viec"] == v)
             for v in VIEC)
    print(f"{ten}: đúng {len(dat)}/{len(ds)}, "
          f"có nguồn {sum(not d['la'] for d in dat)}, "
          f"đúng cả ba lượt {ba}/12 việc")
    return ds

goc = bang("goc")
# %% tung_viec
for v, (de, _, _) in VIEC.items():
    x = [d for d in goc if d["viec"] == v]
    print(f"{v:2d} {sum(d['dat'] for d in x)}/3  {de[:52]}…")
# %% la
for d in goc:
    if d["dat"] and d["la"]:
        print(d["viec"], d["seed"], d["dap_an"], "|", d["la"])
# %% lap
lap = bang("goc_lap")
khac = [v for v in VIEC
        if sum(d["dat"] for d in goc if d["viec"] == v)
        != sum(d["dat"] for d in lap if d["viec"] == v)]
print("việc đổi điểm:", khac)
# %% co
for ten in ("goc_2B", "goc", "goc_9B"):
    bang(ten)
