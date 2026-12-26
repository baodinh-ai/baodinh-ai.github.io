# %% di_ve
import sys
from khach_mcp import Khach

k = Khach([sys.executable, "may_mcp.py"], xem=True)
k.gui("server/discover")
# %% ds
bo = k.bo()
# %% goi
print(k.goi("tim_bai", tu_khoa="AdaBoost"))
# %% loi
k.goi("doc_code", slug="khong-co-bai-nay")
# %% noi
from cong_cu import BO
from tac_tu import chay
from viec import VIEC

k.xem = False
bo["chay_python"] = BO["chay_python"]
tin = chay(VIEC[4][0], bo)
print([goi["function"]["name"] for t in tin
       for goi in t.get("tool_calls") or []])
print(tin[-1]["content"])
# %% dem
from may import hoi_may

def token(bo):
    ra = hoi_may([{"role": "user", "content": "Chào"}], bo,
                 max_tokens=1)
    return ra["usage"]["prompt_tokens"]

khong = token(None)
print("không có công cụ:", khong, "token")
for n in (1, 2, 3):
    phan = dict(list(bo.items())[:n])
    print(f"{n} công cụ: thêm {token(phan) - khong} token")
nhieu = {f"cong_cu_{i}": bo["doc_code"] for i in range(50)}
print(f"50 công cụ: thêm {token(nhieu) - khong} token")
# %% cu
# máy khách theo bản cũ: bắt tay trước
import json

k.p.stdin.write(json.dumps({
    "jsonrpc": "2.0", "id": 99, "method": "initialize",
    "params": {"protocolVersion": "2025-11-25"}}) + "\n")
k.p.stdin.flush()
print(k.p.stdout.readline() or "(không trả lời)")
