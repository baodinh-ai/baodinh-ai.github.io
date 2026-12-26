"""8.4: change the three tools, one thing at a time."""
import difflib
import json
import subprocess
import tempfile
from pathlib import Path

from tools import (BOX, NAMES, POSTS, TOOLS, field, find_posts,
                   read_code, run_python)

SAMPLE = {                     # 1. show one sample result
    "find_posts": "\nExample: find_posts(\"decision trees\") returns:\n"
                  + find_posts("decision trees"),
    "read_code": "\nExample: read_code(\"decision-trees\") returns:\n"
                 + read_code("decision-trees")[:300] + "\n...",
    "run_python": "\nExample: run_python(\"x = 6\\nprint(x * 7)\") "
                  "returns:\n42"}
WITH_SAMPLE = {n: (f, d + SAMPLE[n], a)
               for n, (f, d, a) in TOOLS.items()}


def read_or_hint(slug):        # 2. errors that say what to do
    if slug not in POSTS:
        near = difflib.get_close_matches(slug, NAMES, 3, 0)
        return (f"There is no post '{slug}'. Similar names: "
                f"{', '.join(near)}. Use find_posts to get the "
                "exact name.")
    return read_code(slug)


def run_or_hint(code):
    out = run_python(code)
    if "NameError" in out:
        out += ("\nEvery call is a new program, so variables "
                "from earlier calls are gone. Send the whole "
                "program again, imports included.")
    elif "(nothing printed)" in out:
        out += "\nAdd print() for the results you need."
    elif "Error" in out:
        out += ("\nFix that line and send the whole program "
                "again.")
    return out


WITH_HINTS = {
    **TOOLS, "read_code": (read_or_hint, *TOOLS["read_code"][1:]),
    "run_python": (run_or_hint, *TOOLS["run_python"][1:])}

def read_any(slug):            # takes the whole line
    return read_code(slug.split(":")[0].strip())


FORGIVING = {**TOOLS, "read_code": (read_any,
                                    *TOOLS["read_code"][1:])}

READY = '''import json as _j
_B = _j.load(open("blog.json"))
def find_posts(query):
    from sklearn.feature_extraction.text import TfidfVectorizer
    d = TfidfVectorizer(sublinear_tf=True)
    s = (d.fit_transform(b["text"] for b in _B.values())
         @ d.transform([query]).T).toarray()[:, 0]
    names = list(_B)
    return "\\n".join(f"{names[i]}: {_B[names[i]]['title']}"
                     for i in s.argsort()[::-1][:4] if s[i] > 0)
def read_code(slug):
    return _B[slug]["code"]
'''
BLOG_JSON = json.dumps({s: {
    "title": field(v, "title"), "code": read_code(s),
    "text": (field(v, "title") + " ") * 5 + v}
    for s, v in POSTS.items()})


def run_ready(code):           # 3. a single tool
    with tempfile.TemporaryDirectory() as d:
        Path(d, "blog.json").write_text(BLOG_JSON)
        Path(d, "ready.py").write_text(READY)
        Path(d, "code.py").write_text(
            "from ready import find_posts, read_code\n" + code)
        r = subprocess.run(["bash", BOX, d], text=True,
                           capture_output=True, timeout=90)
    return (r.stdout + r.stderr)[-6000:] or "(nothing printed)"


ONE_TOOL = {"run_python": (
    run_ready,
    "Run a Python program and return whatever it prints. Two "
    "functions are ready to use: find_posts(query) returns the "
    "names of posts on the blog, read_code(slug) returns the "
    "code of one post as a string. Remember to print() what "
    "you need.",
    {"code": "the whole program"})}


def edit_and_run(slug, old, new):  # 4. change one spot
    if slug not in POSTS:
        return read_or_hint(slug)
    code = read_code(slug)
    if code.count(old) == 0:
        return f"The text '{old}' is not in this post's code."
    return run_python(code.replace(old, new))


WITH_EDIT = {**TOOLS, "edit_and_run": (
    edit_and_run,
    "Run all the code of one post again after replacing the "
    "text old with the text new. Make old and new the same to "
    "run the original.",
    {"slug": "the post name", "old": "text found in the code",
     "new": "text to put there"})}


def find_or_end(query):        # 5. say when there is no such post
    return find_posts(query) + (
        f"\n(The blog has {len(POSTS)} posts. If none of the "
        "above is on the topic, the blog has no such post.)")


WITH_END = {**TOOLS, "find_posts": (find_or_end,
                                    *TOOLS["find_posts"][1:])}

KITS = {"base": TOOLS, "sample": WITH_SAMPLE, "hints": WITH_HINTS,
        "code": ONE_TOOL, "edit": WITH_EDIT, "end": WITH_END}
