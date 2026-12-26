# %% bang
import json
from ket_luan import KET_LUAN

that = {(ten, seed): v for ten, seed, v in
        json.load(open("su_that.json"))}
for ten, (slug, _, cau, _) in KET_LUAN.items():
    dem = sum(that[ten, s] is True for s in range(100, 200))
    print(f"{dem:3d}/100  {slug}: {cau}")
# %% soi
ds = [json.loads(d) for d in open("kq/soi_goc.jsonl")]
khop = [d for d in ds if d["noi"] == d["that"]]
print(f"{len(khop)}/{len(ds)} khớp với script")
print("không trả lời:", sum(d["noi"] is None for d in ds))
sai = [d for d in ds if d["that"] is False]
print(f"kết luận hỏng: {len(sai)} lượt, agent nhận ra "
      f"{sum(d['noi'] is False for d in sai)}")
giay = sum(d["s"] for d in ds) / len(ds)
print(f"trung bình {giay:.0f} giây một lượt")
# %% tung
for ten in KET_LUAN:
    x = [d for d in ds if d["ten"] == ten]
    print(f"{ten:9s}", [f"{d['that']}/{d['noi']}" for d in x])
