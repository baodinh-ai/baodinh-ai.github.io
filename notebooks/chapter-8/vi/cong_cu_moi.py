"""8.4: từng thay đổi một trên ba công cụ."""
import difflib
import json
import subprocess
import tempfile
from pathlib import Path

from cong_cu import BAI, BO, HOP, TEN, chay_python, doc_code, muc, tim_bai

MAU = {                        # 1. cho xem trước một kết quả mẫu
    "tim_bai": "\nVí dụ tim_bai(\"cây quyết định\") trả về:\n"
               + tim_bai("cây quyết định"),
    "doc_code": "\nVí dụ doc_code(\"decision-trees\") trả về:\n"
                + doc_code("decision-trees")[:300] + "\n...",
    "chay_python": "\nVí dụ chay_python(\"x = 6\\nprint(x * 7)\") "
                   "trả về:\n42"}
BO_MAU = {t: (h, m + MAU[t], c) for t, (h, m, c) in BO.items()}


def doc_loi(slug):             # 2. báo lỗi kèm cách sửa
    if slug not in BAI:
        gan = difflib.get_close_matches(slug, TEN, 3, 0)
        return (f"Không có bài '{slug}'. Tên gần giống: "
                f"{', '.join(gan)}. Dùng tim_bai để tìm "
                "tên đúng.")
    return doc_code(slug)


def chay_loi(code):
    ra = chay_python(code)
    if "NameError" in ra:
        ra += ("\nMỗi lần gọi là một chương trình mới, biến "
               "của lần trước đã mất. Gửi lại toàn bộ code, "
               "kể cả import.")
    elif "(không in ra gì)" in ra:
        ra += "\nThêm print() cho kết quả cần xem."
    elif "Error" in ra:
        ra += ("\nSửa dòng bị lỗi rồi gửi lại toàn bộ "
               "chương trình.")
    return ra


BO_LOI = {**BO, "doc_code": (doc_loi, *BO["doc_code"][1:]),
          "chay_python": (chay_loi, *BO["chay_python"][1:])}

def doc_rong(slug):            # nhận luôn cả dòng tim_bai in ra
    return doc_code(slug.split(":")[0].strip())


BO_RONG = {**BO, "doc_code": (doc_rong, *BO["doc_code"][1:])}

SAN = '''import json as _j
_B = _j.load(open("blog.json"))
def tim_bai(tu_khoa):
    from sklearn.feature_extraction.text import TfidfVectorizer
    d = TfidfVectorizer(sublinear_tf=True)
    s = (d.fit_transform(b["chu"] for b in _B.values())
         @ d.transform([tu_khoa]).T).toarray()[:, 0]
    ten = list(_B)
    return "\\n".join(f"{ten[i]}: {_B[ten[i]]['tua']}"
                     for i in s.argsort()[::-1][:4] if s[i] > 0)
def doc_code(slug):
    return _B[slug]["code"]
'''
BLOG_JSON = json.dumps({s: {
    "tua": muc(v, "title"), "code": doc_code(s),
    "chu": (muc(v, "title") + " ") * 5 + v} for s, v in BAI.items()})


def chay_co_san(code):         # 3. chỉ một công cụ
    with tempfile.TemporaryDirectory() as d:
        Path(d, "blog.json").write_text(BLOG_JSON)
        Path(d, "san.py").write_text(SAN)
        Path(d, "code.py").write_text(
            "from san import tim_bai, doc_code\n" + code)
        r = subprocess.run(["bash", HOP, d], text=True,
                           capture_output=True, timeout=90)
    return (r.stdout + r.stderr)[-6000:] or "(không in ra gì)"


BO_CODE = {"chay_python": (
    chay_co_san,
    "Chạy một chương trình Python và trả về những gì nó in "
    "ra. Có sẵn hai hàm: tim_bai(tu_khoa) trả về tên các bài "
    "trên blog, doc_code(slug) trả về code của một bài dưới "
    "dạng chuỗi. Nhớ print() thứ cần xem.",
    {"code": "toàn bộ chương trình"})}


def sua_va_chay(slug, cu, moi):   # 4. sửa đúng một chỗ
    code = doc_loi(slug)
    if slug not in BAI:
        return code
    if code.count(cu) == 0:
        return f"Không thấy đoạn '{cu}' trong code của bài."
    return chay_python(code.replace(cu, moi))


BO_SUA = {**BO, "sua_va_chay": (
    sua_va_chay,
    "Chạy lại toàn bộ code của một bài sau khi thay đoạn cu "
    "bằng đoạn moi. Để cu và moi giống nhau thì chạy bản gốc.",
    {"slug": "tên bài", "cu": "đoạn code có trong bài",
     "moi": "đoạn thay vào"})}


def tim_het(tu_khoa):          # 5. nói rõ khi không có bài
    return tim_bai(tu_khoa) + (
        f"\n(Blog có {len(BAI)} bài. Nếu không bài nào ở trên "
        "đúng chủ đề thì blog không có bài đó.)")


BO_HET = {**BO, "tim_bai": (tim_het, *BO["tim_bai"][1:])}

CAC_BO = {"goc": BO, "mau": BO_MAU, "loi": BO_LOI,
          "code": BO_CODE, "sua": BO_SUA, "het": BO_HET}
