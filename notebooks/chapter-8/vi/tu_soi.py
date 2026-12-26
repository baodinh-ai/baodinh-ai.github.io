"""8.9: agent chạy lại kết luận trên blog với seed khác. python tu_soi.py <tên> <bộ công cụ>"""
import json, os, re, sys, time
from concurrent.futures import ThreadPoolExecutor
from ket_luan import KET_LUAN, doi_seed
from cong_cu_moi import CAC_BO
from tac_tu import DAN, vong
from viec import dap_an
DAN9 = DAN + '\nDòng đáp án chỉ ghi "Đáp án: đúng" hoặc "Đáp án: sai", kèm các con số làm bằng chứng.'
def de(ten, seed):
    slug, cu, kl, _ = KET_LUAN[ten]; dong = cu.split("\n")[0]
    return f'Bài {slug} có kết luận: "{kl}". Trong code của bài, đổi seed ở chỗ `{dong}` thành {seed}, giữ nguyên mọi thứ khác, rồi chạy lại. Với seed mới, kết luận đó còn đúng không?'
def nghe(tin):
    d = dap_an(tin).lower().strip("* "); return True if d.startswith("đúng") else False if d.startswith("sai") or d.startswith("không") else None
if __name__ == "__main__":
    that = {(t, s): v for t, s, v in json.load(open("su_that.json"))}; f = f"kq/soi_{sys.argv[1]}.jsonl"; os.makedirs("kq", exist_ok=True)
    co = {(d["ten"], d["seed"]) for d in map(json.loads, open(f))} if os.path.exists(f) else set()
    def mot(c):
        if c in co: return
        ghi = []; t = time.time(); tin = vong([{"role": "system", "content": DAN9}, {"role": "user", "content": de(*c)}], CAC_BO[sys.argv[2]], c[1], ghi=ghi)
        d = dict(ten=c[0], seed=c[1], that=that[c], noi=nghe(tin), s=round(time.time() - t), dap_an=dap_an(tin), do=[{**r["usage"], **r.get("timings", {})} for r in ghi], tin=tin)
        open(f, "a").write(json.dumps(d, ensure_ascii=False) + "\n"); print(*c, "thật", d["that"], "agent", d["noi"], len(ghi), d["s"], d["dap_an"][:120], flush=True)
    with ThreadPoolExecutor(int(os.environ.get("NP", 6))) as p: list(p.map(mot, [(t, s) for s in (100, 101, 102) for t in KET_LUAN]))
    ds = [json.loads(l) for l in open(f)]; x = [d for d in ds if isinstance(d["that"], bool)]; print("khớp", sum(d["noi"] == d["that"] for d in x), "/", len(x), "không trả lời", sum(d["noi"] is None for d in x))
