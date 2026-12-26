"""Chạy lại riêng cell `doi` của p1 sau khi sửa cách đọc dấu âm."""
import contextlib, io, json, re, sys
lang, thu = sys.argv[1], {"vi": "kq", "en": "results"}[sys.argv[1]]
import os; os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), lang)); sys.path.insert(0, ".")
o = dict(c.split("\n", 1) for c in re.split(r"^# %% ", open("p1.py").read(), flags=re.M)[1:])
nhan = re.split(r"^for \w+, \w+ in \[", o["nhan"], flags=re.M)[0]
ns = {"__name__": "__main__"}
with contextlib.redirect_stdout(io.StringIO()): exec(o["mo"], ns)
exec(nhan, ns)
goc, giu = ns["dung_cong_cu" if lang == "vi" else "with_tool"], []
def ghi(*a, **k):
    r = goc(*a, **k); giu.append([a[0], r[0]]); return r
ns["dung_cong_cu" if lang == "vi" else "with_tool"] = ghi
b = io.StringIO()
with contextlib.redirect_stdout(b): exec(o["doi"], ns)
f = f"{thu}/p1.json"; kq = json.load(open(f)); kq["doi"]["out"] = b.getvalue(); json.dump(kq, open(f, "w"), ensure_ascii=False, indent=1)
json.dump(giu, open(f"{thu}/p1_doi_tra.json", "w"), ensure_ascii=False, indent=1); print(b.getvalue())
