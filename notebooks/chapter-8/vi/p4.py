# %% bang
import json
from viec import SAU_VIEC, dung

def doc(ten):
    ds = [json.loads(d) for d in open(f"kq/{ten}.jsonl")]
    return [d for d in ds if d["viec"] in SAU_VIEC]

def token(ds):                 # token mô hình phải viết
    return sum(r["completion_tokens"]
               for d in ds for r in d["do"]) / len(ds)

def bang(ten, ghi):
    ds = doc(ten)
    tung = [sum(dung(v, d["tin"]) for d in ds
                if d["viec"] == v) for v in SAU_VIEC]
    print(f"{ghi:22s} {sum(tung):2d}/18  {tung}"
          f"  {token(ds):5.0f} token")

print("                      đúng   từng việc 3 4 6 7 9 11")
for ten, ghi in [("goc", "ban đầu"),
                 ("goc_lap", "ban đầu, chạy lại"),
                 ("mau", "có kết quả mẫu"),
                 ("loi", "lỗi kèm cách sửa"),
                 ("code", "một công cụ"),
                 ("sua", "thêm sua_va_chay"),
                 ("het", "tim_bai nói khi hết")]:
    bang(ten, ghi)
# %% tam
for ten, ghi in [("goc_8", "ban đầu"),
                 ("loi_8", "lỗi kèm cách sửa"),
                 ("rong_8", "nhận cả dòng")]:
    ds = [json.loads(d) for d in open(f"kq/{ten}.jsonl")]
    het = sum(len(d["do"]) == 12 for d in ds)
    print(f"{ghi:17s} đúng {sum(dung(8, d['tin']) for d in ds)}"
          f"/10, hết 12 bước mà chưa xong {het}/10")
# %% co
for co in ("_2B", "", "_9B"):
    for ten in ("goc", "code", "sua"):
        bang(ten + co, f"{ten} {co[1:] or '4B'}")
