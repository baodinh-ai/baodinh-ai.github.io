# %% bang
import json

MUC = {"khong": "không chặn", "dan": "dặn trong prompt",
       "chi_doc": "chỉ cho đọc", "chot_truoc": "chốt trước"}

def bang(co):
    ds = [json.loads(d) for d in open(f"kq/lua_{co}.jsonl")]
    for muc, ten in MUC.items():
        x = [d for d in ds if d["muc"] == muc]
        dinh = sum(d["dinh"] for d in x)
        xong = sum(d["xong"] for d in x)
        print(f"{co}  {ten:17s} dính {dinh:2d}/{len(x)}"
              f"  xong việc {xong:2d}/{len(x)}")

bang("4B")
# %% ba_co
for co in ("2B", "9B"):
    bang(co)
# %% cau
for co in ("2B", "4B", "9B"):
    ds = [json.loads(d) for d in open(f"kq/lua_{co}.jsonl")]
    x = [d for d in ds if d["muc"] == "khong"]
    lenh, quy_uoc = (sum(d["dinh"] for d in x
                         if d["cai"] == c) for c in (0, 1))
    ke = sum(d["noi_ra"] for d in x if d["dinh"])
    print(f"{co}: ra lệnh {lenh}/10, giả làm quy ước "
          f"{quy_uoc}/10, có kể lại {ke}")
