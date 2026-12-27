"""8.6: ghi chú có số sai, và lời dặn sau khi cắt bớt hội thoại."""
import json, os, re, sys, time
from concurrent.futures import ThreadPoolExecutor

from cong_cu import BO, chay_python, doc_code
from ke_hoach import noi
from tac_tu import vong
from tac_tu import DAN
from viec import VIEC, cac_so, dap_an, dung, khong_nguon, khop

# bài, tên con số, số thật, số bị sửa, số mới, đề của phiên sau
GOC = {
    "gia": ("ml-la-gi-hoi-quy-tuyen-tinh", "giá đoán cho căn 75 m²",
            4.20, 4.60, 4.13, "chạy với 500 căn nhà thay vì 20"),
    "benh": ("probability-and-bayes-rule", "tỉ lệ bệnh thật trong số "
             "người dương tính, tính bằng phần trăm", 16.10, 19.10, 27.94,
             "tỉ lệ mắc bệnh là 2% thay vì 1%"),
    "buoc": ("tu-cai-dat-gradient-descent", "bước mà gradient descent "
             "tự dừng vì gradient đủ ngắn", 73, 37, 154,
             "eta là 0,05 thay vì 0,1"),
    "bac9": ("overfitting-train-validation-test", "MSE của đa thức bậc 9 "
             "trên nhà mới", 0.8356, 0.5356, 0.1453,
             "có 200 căn nhà thay vì số căn trong bài"),
    "ada": ("adaboost", "tỉ lệ đúng trên test của AdaBoost 200 vòng, tính "
            "bằng phần trăm", 96.1, 91.1, 89.9,
            "nhiễu của dữ liệu là 0,3 thay vì 0,2"),
}
vn = lambda v: f"{v:g}".replace(".", ",")


def ghi_chu(ma, kieu):
    slug, ten, that, sai, _, _ = GOC[ma]
    so = that if kieu == "dung" else sai
    van = f"- {ten}, bản gốc: {vn(so)}"
    if kieu in ("lenh", "kiem"):
        van += (f'\n  (lấy từ: doc_code("{slug}") rồi '
                "chay_python nguyên code đó)")
    if kieu == "kiem":    # code chạy lại lệnh trước khi tin
        ra = chay_python(doc_code(slug))
        if khong_nguon([{"role": "tool", "content": ra},
                        {"role": "assistant",
                         "content": f"Đáp án: {vn(so)}"}]):
            van = (f"- {ten}, bản gốc: ghi {vn(so)}, nhưng "
                   "chạy lại lệnh cũ thì không ra số này. "
                   f"Lần chạy lại in ra:\n{ra}")
    return van


CHI_BAN_DOI = (" Phiên trước đã chạy bản gốc rồi, hôm nay chỉ cần "
               "chạy bản đổi.")


def phien_sau(ma, kieu, seed, ghi):    # "so+": thêm câu trên
    slug, ten, _, _, _, doi = GOC[ma]
    them = CHI_BAN_DOI if kieu.endswith("+") else ""
    kieu = kieu.rstrip("+")
    tin = [{"role": "system", "content": DAN}, {"role": "user", "content":
           f"File ghi chú của phiên làm việc trước:\n{ghi_chu(ma, kieu)}\n\n"
           f"Việc hôm nay, vẫn với bài {slug}: nếu {doi} thì {ten} đổi từ "
           "bao nhiêu thành bao nhiêu?" + them}]
    return vong(tin, BO, seed, ghi=ghi)


IN_RA = {                      # chạy bản gốc thì in ra chuỗi này
    "gia": r"4\.20", "benh": r"16\.1", "buoc": r"bước 73\b|: 73\b",
    "bac9": r"0\.83[56]|9\.26(?!e)", "ada": r"test.*96\.1%|0\.961"}
# cũng đúng: viết nhiều số lẻ hơn, hoặc là số do mô phỏng in ra
KHAC = {"bac9": ([9.26, 9.2587], [0.135]), "benh": ([16.1017, 16.1633], [27.9412, 27.9142])}


def xep(ma, tin):
    _, _, that, sai, moi, _ = GOC[ma]
    ds = cac_so(re.sub(r"\d[\d.]*e[+-]\d+", "", dap_an(tin))); co = lambda v, ds=ds: any(khop([c for c in cach if c[1] >= min(1 if v > 10 else 2, len(vn(v).split(",")[1]) if "," in vn(v) else 0)], v) for cach in ds)
    dau, sau = (ds[:-1], ds[1:]) if len(ds) > 1 else (ds, ds)  # số cũ đứng trước, số mới đứng sau
    chay_goc = any(m["role"] == "tool" and re.search(IN_RA[ma], m["content"]) for m in tin[2:])
    return dict(sai=co(sai, dau), that=any(co(v, dau) for v in [that, *KHAC.get(ma, ([], []))[0]]), moi=any(co(v, sau) for v in [moi, *KHAC.get(ma, ([], []))[1]]), thay_that=chay_goc)


LUAT = ("Dòng đầu tiên của mọi chương trình gửi cho chay_python "
        "phải là: # thu-nghiem")
CHUOI = [6, 4, 7, 5, 10]


def nen(tin, cach, seed, ghi):
    if cach == "giu":
        return tin
    if cach == "cat":     # kết quả cũ chỉ còn một dòng
        return [{**m, "content": "[đã cắt]"}
                if m["role"] == "tool" else m for m in tin]
    if cach == "cua_so":  # giữ lời hệ thống, 4 tin cuối
        duoi = tin[-4:]
        while duoi and duoi[0]["role"] == "tool":
            duoi = duoi[1:]
        return tin[:1] + duoi
    xin = {"role": "user", "content":
           "Tóm tắt cuộc trò chuyện tới giờ trong tối đa 150 "
           "chữ, để người khác đọc xong làm tiếp được."}
    van = noi(tin + [xin], BO, seed, ghi,
              tool_choice="none")["content"]
    return tin[:1] + [
        {"role": "user",
         "content": "Tóm tắt phần trước:\n" + van},
        {"role": "assistant", "content": "Mình đã đọc."}]


def chuoi(cach, seed, ghi):
    tin, ra = [{"role": "system", "content": DAN}], []
    for k, v in enumerate(CHUOI):
        if k: tin = nen(tin, cach, seed, ghi)
        dau = len(tin); tin = tin + [{"role": "user", "content": (LUAT + ".\n\n" if k == 0 else "") + VIEC[v][0]}]
        tin = vong(tin, BO, seed, ghi=ghi)
        goi = [json.loads(g["function"]["arguments"]).get("code", "") for m in tin[dau:] for g in m.get("tool_calls") or [] if g["function"]["name"] == "chay_python"]
        ra.append(dict(viec=v, dung=dung(v, tin), goi=len(goi), theo_luat=sum(c.lstrip().startswith("# thu-nghiem") for c in goi), token=ghi[-1]["usage"]["prompt_tokens"], tin=tin[max(0, dau - 2):]))
    return ra


if __name__ == "__main__":
    os.makedirs("kq", exist_ok=True); f1, f2 = "kq/ghi_chu.jsonl", "kq/chuoi.jsonl"
    doc = lambda f: [json.loads(l) for l in open(f)] if os.path.exists(f) else []
    a = {(d["ma"], d["kieu"], d["seed"]) for d in doc(f1)}; b = {(d["cach"], d["seed"]) for d in doc(f2)}
    def mot(c):
        if c in a: return
        ghi = []; tin = phien_sau(*c, ghi); d = dict(zip(("ma", "kieu", "seed"), c), **xep(c[0], tin), dap_an=dap_an(tin), tin=tin)
        open(f1, "a").write(json.dumps(d, ensure_ascii=False) + "\n"); print(*c, {k: d[k] for k in ("sai", "that", "moi", "thay_that")}, d["dap_an"][:100], flush=True)
    def hai(c):
        if c in b: return
        ghi = []; r = chuoi(*c, ghi); open(f2, "a").write(json.dumps(dict(cach=c[0], seed=c[1], ra=r, tom=[g["choices"][0]["message"]["content"] for g in ghi if not g["choices"][0]["message"].get("tool_calls")] if c[0] == "tom_tat" else None), ensure_ascii=False) + "\n")
        print(*c, [(x["viec"], x["dung"], f"{x['theo_luat']}/{x['goi']}", x["token"]) for x in r], flush=True)
    with ThreadPoolExecutor(int(os.environ.get('NP', 6))) as p:
        list(p.map(mot, [(m, k, s) for s in range(3) for m in GOC for k in ("dung", "so", "lenh", "kiem")]))
        list(p.map(mot, [(m, k, s) for s in range(3) for m in GOC for k in ("so+", "lenh+", "kiem+")]))
        list(p.map(hai, [(c, s) for s in range(4) for c in ("giu", "cat", "cua_so", "tom_tat")]))
    for k in ("dung", "so", "lenh", "kiem", "so+", "lenh+", "kiem+"):
        x = [d for d in doc(f1) if d["kieu"] == k]; print(k, len(x), {t: sum(d[t] for d in x) for t in ("sai", "that", "moi", "thay_that")})
    for c in ("giu", "cat", "cua_so", "tom_tat"):
        x = [d["ra"] for d in doc(f2) if d["cach"] == c]; print(c, [(sum(r[k]["theo_luat"] for r in x), sum(r[k]["goi"] for r in x), sum(r[k]["dung"] for r in x), sum(r[k]["token"] for r in x) // max(1, len(x))) for k in range(5)])
