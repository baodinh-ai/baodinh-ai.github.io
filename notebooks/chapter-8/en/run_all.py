"""python run_all.py <8.3|8.4|8.5> [suffix] [names...]"""
import sys
from suite import suite
from tasks import SIX
what, tail, names = sys.argv[1], (sys.argv + [""])[2], sys.argv[3:]
if what == "8.3": suite("base" + tail)
if what == "8.4":
    from new_tools import KITS
    for t in names or [t for t in KITS if t != "base"]: suite(t + tail, SIX, tools=KITS[t])
if what == "8.5":
    from plans import WAYS
    for t in names or [t for t in WAYS if t != "steps"]: suite(t + tail, how=WAYS[t])
if what == "8":                # task 8 alone, where errors are common, ten seeds
    from new_tools import FORGIVING, KITS
    for t, kit in (("base", KITS["base"]), ("hints", KITS["hints"]), ("forgiving", FORGIVING)): suite(t + "_8", [8], range(10), tools=kit)
