"""8.9: agent chạy lại kết luận trên blog với seed khác.
python tu_soi.py <tên file kết quả> <bộ công cụ>"""
import json
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor

from cong_cu_moi import CAC_BO
from ket_luan import KET_LUAN
from tac_tu import DAN, vong
from viec import dap_an

DAN9 = DAN + ('\nDòng đáp án chỉ ghi "Đáp án: đúng" hoặc '
              '"Đáp án: sai", kèm các con số làm bằng chứng.')


def de(ten, seed):
    slug, cu, ket_luan, _ = KET_LUAN[ten]
    dong = cu.split("\n")[0]
    return (f'Bài {slug} có kết luận: "{ket_luan}". Trong code '
            f"của bài, đổi seed ở chỗ `{dong}` thành {seed}, "
            "giữ nguyên mọi thứ khác, rồi chạy lại. Với seed "
            "mới, kết luận đó còn đúng không?")


def nghe(tin):                 # True, False, hoặc không rõ
    d = dap_an(tin).lower().strip("* ")
    if d.startswith("đúng"):
        return True
    if d.startswith(("sai", "không")):
        return False
    return None


def mot(ten, seed, bo, that):
    ghi, t = [], time.time()
    tin = vong([{"role": "system", "content": DAN9},
                {"role": "user", "content": de(ten, seed)}],
               bo, seed, ghi=ghi)
    return dict(
        ten=ten, seed=seed, that=that, noi=nghe(tin),
        s=round(time.time() - t), dap_an=dap_an(tin),
        do=[{**r["usage"], **r.get("timings", {})} for r in ghi],
        tin=tin)


if __name__ == "__main__":
    f, bo = f"kq/soi_{sys.argv[1]}.jsonl", CAC_BO[sys.argv[2]]
    os.makedirs("kq", exist_ok=True)
    that = {(t, s): v for t, s, v in json.load(open("su_that.json"))}
    cu = [json.loads(d) for d in open(f)] if os.path.exists(f) else []
    co = {(d["ten"], d["seed"]) for d in cu}

    def lam(c):
        if c in co:
            return
        d = mot(*c, bo, that[c])
        with open(f, "a") as ra:
            ra.write(json.dumps(d, ensure_ascii=False) + "\n")
        print(*c, "thật", d["that"], "agent", d["noi"],
              len(d["do"]), d["s"], d["dap_an"][:120], flush=True)

    with ThreadPoolExecutor(int(os.environ.get("NP", 4))) as p:
        list(p.map(lam, [(t, s) for s in (100, 101, 102)
                         for t in KET_LUAN]))
    ds = [json.loads(d) for d in open(f)]
    print("khớp", sum(d["noi"] == d["that"] for d in ds), "/",
          len(ds), "không trả lời", sum(d["noi"] is None for d in ds))
