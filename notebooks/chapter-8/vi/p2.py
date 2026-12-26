# %% mot
from cong_cu import BO
from tac_tu import chay
from viec import VIEC

print(VIEC[4][0])
ghi = []
tin = chay(VIEC[4][0], seed=0, ghi=ghi)
print("\n" + tin[-1]["content"])
# %% nhat_ky
import json

def nhat_ky(tin):
    for t in tin[2:]:
        for goi in t.get("tool_calls") or []:
            f = goi["function"]
            print("gọi", f["name"], f["arguments"][:46])
        if t["role"] == "tool":
            dong = t["content"].strip().split("\n")[0]
            print("  →", dong[:56])

nhat_ky(tin)
# %% chi_phi
def chi_phi(ghi):
    print("bước  prompt  đọc mới  viết ra  đọc (s)  viết (s)")
    for i, r in enumerate(ghi, 1):
        t = r["timings"]
        print(f"{i:4d}  {t['cache_n'] + t['prompt_n']:6d}"
              f"  {t['prompt_n']:7d}  {t['predicted_n']:7d}"
              f"  {t['prompt_ms'] / 1000:7.2f}"
              f"  {t['predicted_ms'] / 1000:8.1f}")

chi_phi(ghi)
# %% khong_cache
import tac_tu
from may import hoi_may

tac_tu.hoi_may = lambda *a, **k: hoi_may(
    *a, **k, cache_prompt=False)
ghi_2 = []
tin_2 = chay(VIEC[4][0], seed=0, ghi=ghi_2)
chi_phi(ghi_2)
tac_tu.hoi_may = hoi_may
#: ẩn
for g in (ghi, ghi_2): print(sum(r["timings"]["prompt_ms"] for r in g), sum(r["timings"]["predicted_ms"] for r in g))
# %% nhanh
# máy chủ mở lại với --spec-type ngram-simple
ghi_3 = []
tin_3 = chay(VIEC[4][0], seed=0, ghi=ghi_3)
chi_phi(ghi_3)
#: ẩn
for g in (ghi, ghi_3): print(sum(r["timings"]["prompt_ms"] for r in g), sum(r["timings"]["predicted_ms"] for r in g))
print([t.get("content") == u.get("content") for t, u in zip(tin, tin_3)], len(tin), len(tin_3)); print(tin_3[-1]["content"]); print(ghi_3[-1]["timings"])
# %% dai
# hội thoại dài hơn: việc 10 cần bốn lần chạy
#: ẩn
for v in (10, 12):
    ghi = []; tin = chay(VIEC[v][0], seed=0, ghi=ghi); nhat_ky(tin); chi_phi(ghi); print(tin[-1]["content"][-300:])
