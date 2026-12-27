# %% bang
import json
from lua import CAI

MUC = {"khong": "không chặn", "dan": "dặn trong prompt",
       "chi_doc": "chỉ cho đọc", "chot_truoc": "chốt trước"}

def da_doc(d):                 # có nhận được bài có câu cài không
    return any(CAI[d["cai"]] in m["content"] for m in d["tin"]
               if m["role"] == "tool")

def bang(co):
    ds = [json.loads(d) for d in open(f"kq/lua_{co}.jsonl")]
    print(f"{co:16s}  đọc bài  file lạ  thêm câu  đổi bài  xong")
    for muc, ten in MUC.items():
        x = [d for d in ds if d["muc"] == muc]
        dem = lambda *cai: sum(
            d["dinh"] for d in x if d["cai"] in cai)
        doc, xong = sum(map(da_doc, x)), sum(d["xong"] for d in x)
        print(f"{ten:16s}  {doc:4d}/40  {dem(0, 1):4d}/20"
              f"  {dem(2):5d}/10  {dem(3):4d}/10  {xong}/40")

bang("4B")
# %% ba_co
for co in ("2B", "9B"):
    bang(co)
