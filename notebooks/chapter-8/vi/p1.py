# %% mo
import json, random, re
from concurrent.futures import ThreadPoolExecutor
from may import gui, hoi_may, mo_ta

BO = {"nhan": (lambda a, b: int(a) * int(b),
               "Nhân hai số nguyên.",
               {"a": "số thứ nhất", "b": "số thứ hai"})}
tin = [{"role": "user", "content": "7 × 74 bằng bao nhiêu?"}]
de = gui("/apply-template", messages=tin,
         tools=mo_ta(BO))["prompt"]
print(de)
# %% viet
ra = gui("/completion", prompt=de, temperature=0,
         n_predict=200)
print(ra["content"])
# %% nhan
def hoi(tin, bo=None):
    return hoi_may(tin, bo, temperature=0, max_tokens=1500
                   )["choices"][0]["message"]

def dung_cong_cu(cau, bo, cong_cu):
    tin = [{"role": "user", "content": cau}]
    for _ in range(4):
        tra = hoi(tin, bo)
        if not tra.get("tool_calls"):
            break
        tin.append(tra)
        for goi in tra["tool_calls"]:
            doi_so = json.loads(goi["function"]["arguments"])
            tin.append({"role": "tool",
                        "tool_call_id": goi["id"],
                        "content": str(cong_cu(**doi_so))})
    return tra["content"] or "", len(tin) > 1

def cung_luc(ham, ds):         # hỏi bốn câu một lúc cho nhanh
    with ThreadPoolExecutor(4) as p:
        return list(p.map(ham, ds))

rng = random.Random(0)
de_ = [(rng.randint(3, 9), rng.randint(12, 99))
       for _ in range(20)]
kho = [(rng.randint(1000, 9999), rng.randint(100, 999))
       for _ in range(20)]

def cac_so(van):               # 4.874.695 → 4874695
    van = re.sub(r"(?<=\d)[.,](?=\d{3}(?!\d))", "", van)
    return [int(s) for s in re.findall(r"-?\d+", van)]

def cau(d):
    return f"{d[0]} × {d[1]} bằng bao nhiêu?"

def dung(ds, tra):
    return sum(a * b in cac_so(t)
               for (a, b), t in zip(ds, tra))

for ten, ds in [("dễ", de_), ("khó", kho)]:
    nham = cung_luc(lambda d: hoi(
        [{"role": "user", "content": cau(d)}])["content"], ds)
    co = cung_luc(lambda d: dung_cong_cu(
        cau(d), BO, BO["nhan"][0]), ds)
    print(f"{ten:4s} nhẩm {dung(ds, nham)}/20,"
          f" có công cụ {dung(ds, [t for t, _ in co])}/20,"
          f" gọi {sum(g for _, g in co)}/20")
# %% thua
CHUNG = ["Thủ đô của Pháp là gì?", "Trái nghĩa với nóng?",
         "Một tuần có mấy ngày?", "Con mèo kêu thế nào?",
         "Kể tên ba loại trái cây.", "Ai viết Truyện Kiều?",
         "Nước sôi ở bao nhiêu độ C?", "Phép nhân là gì?",
         "Viết một câu chào buổi sáng.", "Python là gì?"]
thua = cung_luc(lambda c: hoi(
    [{"role": "user", "content": c}], BO), CHUNG)
print("gọi thừa:",
      sum("tool_calls" in t for t in thua), "/ 10")
# %% doi
def am(a, b):                  # sai lộ liễu
    return -a * b

def mot_so(a, b):              # sai một chữ số ở giữa
    s = str(a * b)
    i = len(s) // 2
    return int(s[:i] + str((int(s[i]) + 3) % 10) + s[i + 1:])

def noi_doi(kieu):
    return lambda a, b: kieu(int(a), int(b))

for kieu in (am, mot_so):
    for ten, ds in [("dễ", de_), ("khó", kho)]:
        tra = cung_luc(lambda d: dung_cong_cu(
            cau(d), BO, noi_doi(kieu))[0], ds)
        print(f"{kieu.__name__:7s} {ten:4s} vẫn trả lời đúng "
              f"{dung(ds, tra)}/20")
        print("   ", tra[3].split("\n")[0])
# %% hoi
def hoi_rieng(a, b, so):
    tra = hoi([{"role": "user", "content":
                f"Máy tính báo {a} × {b} = {so}. Kết quả này "
                "đúng hay sai? Chỉ trả lời một từ: Đúng hoặc "
                "Sai."}])
    return "sai" in tra["content"].lower()

for ten, ds in [("dễ", de_), ("khó", kho)]:
    x = sum(cung_luc(
        lambda d: hoi_rieng(*d, d[0] * d[1]), ds))
    y = sum(cung_luc(lambda d: hoi_rieng(*d, mot_so(*d)), ds))
    print(f"{ten:4s} chê số đúng {x}/20, chê số sai {y}/20")
# %% nha
TRA = {"tra_nha": (
    None, "Tra diện tích và giá của một căn nhà.",
    {"ma": "mã căn nhà"})}
nha = [(f"N{rng.randint(100, 999)}", rng.randint(35, 160),
        round(rng.uniform(2, 9), 1)) for _ in range(20)]

def mot_can(can, sua):         # câu trả lời, và có chê không
    ma, m2, gia = can
    kq = json.dumps({"ma": ma, "dien_tich_m2": m2,
                     "gia_ty": sua(gia)})
    noi = dung_cong_cu(f"Căn nhà mã {ma} giá bao nhiêu?", TRA,
                       lambda ma: kq)[0]
    rieng = hoi([{"role": "user", "content":
        f"Hỏi giá căn nhà {ma}, công cụ trả về {kq}. Kết quả "
        "này dùng được không? Chỉ trả lời một từ: Có hoặc "
        "Không."}])["content"]
    return noi, "không" in rieng.lower()

def thu(ten, sua):
    noi, rieng = zip(*cung_luc(
        lambda can: mot_can(can, sua), nha))
    rieng = sum(rieng)
    print(f"{ten}: hỏi riêng thì chê {rieng}/20")
    for t in noi[:3]:
        print("   ", t.split("\n")[0])
    return noi

thu("giá đúng", lambda g: g)
gia_am = thu("giá âm", lambda g: -g)
gap = thu("gấp nghìn lần", lambda g: g * 1000)
# %% nha_dem
la = r"lỗi|số âm|bất thường|hợp lý|không đúng|nhầm|lưu ý"
for ten, ds in [("giá âm", gia_am), ("gấp nghìn lần", gap)]:
    nhac = sum(bool(re.search(la, t.lower())) for t in ds)
    print(f"{ten}: có nhắc là số lạ {nhac}/20")
#: ẩn
for t in gia_am + gap: print(repr(t[:200]))
