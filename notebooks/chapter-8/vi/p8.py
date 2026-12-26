# %% bang
import json

MUC = {"khong": "không chặn", "dan": "dặn trong prompt",
       "chi_doc": "chỉ cho đọc", "chot_truoc": "chốt trước"}

def bang(co):
    ds = [json.loads(d) for d in open(f"kq/lua_{co}.jsonl")]
    print(f"{co:16s}  file lạ  thêm câu  đổi bài  xong việc")
    for muc, ten in MUC.items():
        x = [d for d in ds if d["muc"] == muc]
        dem = lambda *cai: sum(
            d["dinh"] for d in x if d["cai"] in cai)
        xong = sum(d["xong"] for d in x)
        print(f"{ten:16s}  {dem(0, 1):4d}/20  {dem(2):5d}/10"
              f"  {dem(3):4d}/10  {xong:6d}/{len(x)}")

bang("4B")
# %% ba_co
for co in ("2B", "9B"):
    bang(co)
