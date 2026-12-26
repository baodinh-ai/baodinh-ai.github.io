"""python chay_het.py <8.3|8.4|8.5> [đuôi]: chạy các bộ, bỏ qua lượt đã có"""
import sys
from bo import chay_bo
from viec import SAU_VIEC
b, duoi = sys.argv[1], (sys.argv + [""])[2]
if b == "8.3": chay_bo("goc" + duoi)
if b == "8.4":
    from cong_cu_moi import CAC_BO
    for t in sys.argv[3:] or [t for t in CAC_BO if t != "goc"]: chay_bo(t + duoi, SAU_VIEC if t != "goc" else None, bo=CAC_BO[t])
if b == "8.5":
    from ke_hoach import CACH
    for t in sys.argv[3:] or [t for t in CACH if t != "tung_buoc"]: chay_bo(t + duoi, ham=CACH[t])
if b == "8":                   # riêng việc 8, việc hay gặp lỗi, mười seed
    from cong_cu_moi import BO_RONG, CAC_BO
    for t, bo in (("goc", CAC_BO["goc"]), ("loi", CAC_BO["loi"]), ("rong", BO_RONG)): chay_bo(t + "_8", [8], range(10), bo=bo)
