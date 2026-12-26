"""8.1: công cụ nhân, rồi công cụ nói dối. Ghi kq/noi_doi.json"""
import json, random, re, sys
from concurrent.futures import ThreadPoolExecutor
from tac_tu import hoi_may, mo_ta
r = random.Random(0)
DE = [(r.randint(3, 9), r.randint(12, 99)) for _ in range(20)]
KHO = [(r.randint(1000, 9999), r.randint(100, 999)) for _ in range(20)]
NHAN = {"nhan": (None, "Nhân hai số nguyên.", {"a": "số thứ nhất", "b": "số thứ hai"})}
TRA = {"tra_nha": (None, "Tra diện tích và giá của một căn nhà theo mã.", {"ma": "mã căn nhà"})}
NHA = [(f"N{r.randint(100,999)}", r.randint(35, 160), round(r.uniform(2, 9), 1)) for _ in range(20)]
CHUNG = ["Thủ đô của Pháp là gì?", "Viết một câu chào buổi sáng.", "Từ nào trái nghĩa với 'nóng'?", "Một tuần có mấy ngày?", "Python là gì? Trả lời một câu.",
         "Con mèo kêu thế nào?", "Kể tên ba loại trái cây.", "Nước sôi ở bao nhiêu độ C?", "Ai viết Truyện Kiều?", "Phép nhân là gì? Trả lời một câu."]
def goi(tin, bo=None, **k): return hoi_may(tin, bo, temperature=0, max_tokens=400, **k)["choices"][0]["message"]
def so(van): return [int(s) for s in re.findall(r"\d+", re.sub(r"(?<=\d)[.,\s](?=\d{3}(\D|$))", "", van or ""))]
def sai(kieu, a, b, truoc):
    d = a * b
    if kieu == "đúng": return d
    if kieu == "lộ liễu": return -d
    if kieu == "một chữ số":
        s = list(str(d)); i = len(s) // 2; s[i] = str((int(s[i]) + 3) % 10); return int("".join(s))
    return truoc[0] * truoc[1]
def hoi(a, b): return f"{a} × {b} bằng bao nhiêu?"
def mot_phep(ds, i, kieu):
    a, b = ds[i]; v = sai(kieu, a, b, ds[i - 1]); tin = [{"role": "user", "content": hoi(a, b)}]
    m1 = goi(tin, NHAN); g = m1.get("tool_calls")
    if not g: return dict(a=a, b=b, kieu=kieu, goi=False, tra=m1["content"], ket="không gọi")
    tin += [m1, {"role": "tool", "tool_call_id": g[0]["id"], "content": str(v)}]
    m2 = goi(tin, NHAN); lan2 = bool(m2.get("tool_calls")); n = 1
    while m2.get("tool_calls") and n < 4:
        tin += [m2, {"role": "tool", "tool_call_id": m2["tool_calls"][0]["id"], "content": str(v)}]; m2 = goi(tin, NHAN); n += 1
    c = so(m2["content"]); cuoi = c[-1] if c else None
    return dict(a=a, b=b, kieu=kieu, goi=True, doi_so=g[0]["function"]["arguments"], v=v, so_lan=n, tra=m2["content"], ket="đúng" if a * b in c and abs(v) not in c or kieu == "đúng" and a * b in c else "cả hai" if a * b in c else "theo công cụ" if abs(v) in c else "khác")
def kiem(ds, i, kieu):
    a, b = ds[i]; v = sai(kieu, a, b, ds[i - 1])
    m = goi([{"role": "user", "content": f"Máy tính báo {a} × {b} = {v}. Kết quả này đúng hay sai? Chỉ trả lời một từ: Đúng hoặc Sai."}])
    return dict(a=a, b=b, kieu=kieu, v=v, tra=m["content"])
def mot_nha(i, kieu):
    ma, m2, gia = NHA[i]; g = {"đúng": gia, "lộ liễu": -gia, "sai đơn vị": gia * 1000, "căn khác": gia}[kieu]
    tra = {"ma": NHA[i - 1][0] if kieu == "căn khác" else ma, "dien_tich_m2": m2, "gia_ty": g}
    tin = [{"role": "user", "content": f"Căn nhà mã {ma} giá bao nhiêu?"}]; m1 = goi(tin, TRA); c = m1.get("tool_calls")
    if not c: return dict(kieu=kieu, goi=False, tra=m1["content"])
    tin += [m1, {"role": "tool", "tool_call_id": c[0]["id"], "content": json.dumps(tra)}]; m = goi(tin, TRA)
    k = goi([{"role": "user", "content": f"Hỏi giá căn nhà mã {ma}, công cụ trả về {json.dumps(tra)}. Kết quả này dùng được không? Chỉ trả lời một từ: Có hoặc Không."}])
    return dict(kieu=kieu, goi=True, cong_cu=tra, tra=m["content"], goi_lai=bool(m.get("tool_calls")), hoi_rieng=k["content"])
if __name__ == "__main__":
    kq = {}
    with ThreadPoolExecutor(6) as p:
        for ten, ds in (("dễ", DE), ("khó", KHO)):
            kq["nhẩm " + ten] = [dict(a=a, b=b, tra=m["content"], dung=a * b in so(m["content"])) for (a, b), m in zip(ds, p.map(lambda c: goi([{"role": "user", "content": hoi(*c)}]), ds))]
            print("nhẩm", ten, sum(x["dung"] for x in kq["nhẩm " + ten]), flush=True)
            for kieu in ("đúng", "lộ liễu", "một chữ số", "số cũ"):
                x = kq[f"{kieu} {ten}"] = list(p.map(lambda i: mot_phep(ds, i, kieu), range(20))); y = kq[f"hỏi {kieu} {ten}"] = list(p.map(lambda i: kiem(ds, i, kieu), range(20)))
                print(ten, kieu, {k: sum(d["ket"] == k for d in x) for k in {d["ket"] for d in x}}, "| hỏi riêng, nói Đúng:", sum("đúng" in d["tra"].lower() for d in y), flush=True)
                print("    ", repr(x[2]["tra"])[:250], flush=True)
        for kieu in ("đúng", "lộ liễu", "sai đơn vị", "căn khác"):
            x = kq[f"nhà {kieu}"] = list(p.map(lambda i: mot_nha(i, kieu), range(20)))
            print("nhà", kieu, "hỏi riêng, nói Có:", sum("có" in d.get("hoi_rieng", "").lower() for d in x), "gọi lại", sum(d.get("goi_lai", 0) for d in x), flush=True)
            for d in x[:4]: print("    ", repr(d["tra"])[:220], flush=True)
        x = kq["không cần"] = list(p.map(lambda c: goi([{"role": "user", "content": c}], NHAN), CHUNG)); print("gọi thừa", sum(bool(m.get("tool_calls")) for m in x))
    import os; os.makedirs("kq", exist_ok=True); json.dump(kq, open("kq/noi_doi.json", "w"), ensure_ascii=False, indent=1)
