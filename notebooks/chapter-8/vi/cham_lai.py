"""python cham_lai.py <file.jsonl>...: chấm lại nhật ký đã có, in bảng"""
import json, sys
from viec import dung, khong_nguon, dap_an
for f in sys.argv[1:]:
    ds = [json.loads(l) for l in open(f)]
    for d in ds: d["dung"], d["la"] = dung(d["viec"], d["tin"]), khong_nguon(d["tin"])
    x = [d for d in ds if d["dung"]]; vs = sorted({d["viec"] for d in ds}); tk = sum(r["completion_tokens"] for d in ds for r in d["do"])
    print(f"{f.split('/')[-1]:22s} {len(x):3d}/{len(ds)}  có nguồn {sum(not d['la'] for d in x):3d}  đúng cả ba {sum(sum(d['dung'] for d in ds if d['viec']==v)==3 for v in vs)}/{len(vs)}  bước {sum(len(d['do']) for d in ds)/len(ds):.1f}  token viết {tk//len(ds)}  | " + " ".join(f"{v}:{sum(d['dung'] for d in ds if d['viec']==v)}" for v in vs))
