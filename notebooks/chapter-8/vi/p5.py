# %% bang
import json
from viec import VIEC, dung, khong_nguon

def bang(ten, ghi):
    ds = [json.loads(d) for d in open(f"kq/{ten}.jsonl")]
    dat = [d for d in ds if dung(d["viec"], d["tin"])]
    co = sum(not khong_nguon(d["tin"]) for d in dat)
    do = [r for d in ds for r in d["do"]]
    viet = sum(r["completion_tokens"] for r in do) / len(ds)
    tung = "".join(
        str(sum(d["viec"] == v for d in dat)) for v in VIEC)
    print(f"{ghi:18s} {len(dat):2d}/36  {co:2d}"
          f"  {len(do) / len(ds):4.1f}  {viet:5.0f}  {tung}")

print(f"{'':18s} đúng  nguồn  bước  token  việc 1–12")
for ten, ghi in [("goc", "từng bước"),
                 ("goc_lap", "từng bước, lần 2"),
                 ("bang_loi", "kế hoạch bằng lời"),
                 ("bang_code", "kế hoạch là code"),
                 ("co_kiem", "có code kiểm tra"),
                 ("co_dinh", "bước cố định")]:
    bang(ten, ghi)
