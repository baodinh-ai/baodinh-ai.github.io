import re
import subprocess
import tempfile
from pathlib import Path

from sklearn.feature_extraction.text import TfidfVectorizer

BLOG = Path("blog/content/posts/en")
BOX = Path("hop.sh").resolve()


def field(text, name):         # one field of the header
    m = re.search(rf"^{name}: '?(.*?)'?$", text, re.M)
    return m[1].replace("''", "'") if m else ""


POSTS = {p.stem: p.read_text()
         for p in sorted(BLOG.glob("*.mdx"))}
POSTS = {s: v for s, v in POSTS.items()
         if field(v, "series")
         and int(field(v, "chapter") or 9) < 8}
NAMES = list(POSTS)
counter = TfidfVectorizer(sublinear_tf=True)
table = counter.fit_transform(
    f"{(field(v, 'title') + ' ') * 5}{v}"
    for v in POSTS.values())


def find_posts(query):
    score = table @ counter.transform([query]).T
    score = score.toarray()[:, 0]
    best = score.argsort()[::-1][:4]
    return "\n".join(
        f"{NAMES[i]}: {field(POSTS[NAMES[i]], 'title')}"
        for i in best if score[i] > 0) or "No post found."


def read_code(slug):
    blocks = re.findall(r"```python[^\n]*\n(.*?)\n```",
                        POSTS[slug], re.S)
    return "\n\n".join(blocks)


def run_python(code):
    with tempfile.TemporaryDirectory() as d:
        Path(d, "code.py").write_text(code)
        r = subprocess.run(["bash", BOX, d], text=True,
                           capture_output=True, timeout=60)
    out = (r.stdout + r.stderr)[-3000:]
    return out or "(nothing printed)"


TOOLS = {
    "find_posts": (
        find_posts, "Search the blog for posts by keyword.",
        {"query": "keywords to look for"}),
    "read_code": (
        read_code, "Get all the Python code of one post.",
        {"slug": "a post name returned by find_posts"}),
    "run_python": (
        run_python, "Run a Python program and return "
        "whatever it prints.",
        {"code": "the whole program"}),
}
