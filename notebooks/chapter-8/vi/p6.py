# %% ghi
from ghi_chu import ghi_chu

for kieu in ("so", "lenh", "kiem"):
    print(ghi_chu("gia", kieu)[:260], "\n")
# %% bang
import json

ds = [json.loads(d) for d in open("kq/ghi_chu.jsonl")]
print("ghi chú      lượt  số sai  số thật  số mới đúng")
for kieu, ten in [("dung", "số đúng"), ("so", "chỉ số sai"),
                  ("lenh", "kèm lệnh"), ("kiem", "chạy lại")]:
    x = [d for d in ds if d["kieu"] == kieu]
    sai, that, moi = (sum(d[k] for d in x)
                      for k in ("sai", "that", "moi"))
    print(f"{ten:12s} {len(x):4d}  {sai:6d}  {that:7d}"
          f"  {moi:11d}")
# %% thay
x = [d for d in ds if d["kieu"] in ("so", "lenh")]
thay = [d for d in x if d["thay_that"]]
print(f"đã tự chạy ra số thật: {len(thay)}/{len(x)} lượt")
print(f"trong đó vẫn trả lời bằng số sai: "
      f"{sum(d['sai'] and not d['that'] for d in thay)}")
# %% chuoi
ch = [json.loads(d) for d in open("kq/chuoi.jsonl")]
print("cách         theo lời dặn, việc 1–5   token  đúng")
for cach, ten in [("giu", "giữ hết"), ("cat", "cắt kết quả"),
                  ("cua_so", "4 tin cuối"),
                  ("tom_tat", "tóm tắt")]:
    x = [d["ra"] for d in ch if d["cach"] == cach]
    dem = lambda k, gi: sum(r[k][gi] for r in x)
    theo = [f"{dem(k, 'theo_luat')}/{dem(k, 'goi')}"
            for k in range(5)]
    cuoi = sum(r[4]["token"] for r in x) / len(x)
    diem = sum(v["dung"] for r in x for v in r)
    print(f"{ten:11s} {' '.join(f'{t:>5s}' for t in theo)}"
          f"  {cuoi:5.0f}  {diem:2d}/{5 * len(x)}")
