"""Ba công cụ của agent: tìm bài, đọc code của bài, chạy Python."""
import re
import subprocess
import tempfile
from pathlib import Path

from sklearn.feature_extraction.text import TfidfVectorizer

BLOG = Path("blog/content/posts/vi")
HOP = Path("hop.sh").resolve()


def muc(van, ten):             # đọc một mục ở đầu file .mdx
    m = re.search(rf"^{ten}: '?(.*?)'?$", van, re.M)
    return m[1].replace("''", "'") if m else ""


BAI = {p.stem: p.read_text() for p in sorted(BLOG.glob("*.mdx"))}
BAI = {s: v for s, v in BAI.items()
       if muc(v, "series") and int(muc(v, "chapter") or 9) < 8}
TEN = list(BAI)
dem = TfidfVectorizer(sublinear_tf=True)
bang = dem.fit_transform(
    f"{(muc(v, 'title') + ' ') * 5}{v}" for v in BAI.values())


def tim_bai(tu_khoa):
    diem = (bang @ dem.transform([tu_khoa]).T).toarray()[:, 0]
    top = [i for i in diem.argsort()[::-1][:4] if diem[i] > 0]
    return "\n".join(f"{TEN[i]}: {muc(BAI[TEN[i]], 'title')}"
                     for i in top) or "Không tìm thấy bài nào."


def doc_code(slug):
    khoi = re.findall(r"```python[^\n]*\n(.*?)\n```",
                      BAI[slug], re.S)
    return "\n\n".join(khoi)


def chay_python(code):
    with tempfile.TemporaryDirectory() as d:
        Path(d, "code.py").write_text(code)
        r = subprocess.run(["bash", HOP, d], text=True,
                           capture_output=True, timeout=60)
    return (r.stdout + r.stderr)[-3000:] or "(không in ra gì)"


BO = {
    "tim_bai": (tim_bai, "Tìm bài trên blog theo từ khóa.",
                {"tu_khoa": "từ khóa cần tìm"}),
    "doc_code": (doc_code, "Lấy toàn bộ code Python của một bài.",
                 {"slug": "tên bài mà tim_bai trả về"}),
    "chay_python": (chay_python, "Chạy một chương trình Python "
                    "và trả về những gì nó in ra.",
                    {"code": "toàn bộ chương trình"}),
}
