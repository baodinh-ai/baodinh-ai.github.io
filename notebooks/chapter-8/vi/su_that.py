import json, sys, warnings, os
os.environ["OMP_NUM_THREADS"]="1"; warnings.filterwarnings("ignore")
from concurrent.futures import ProcessPoolExecutor
from ket_luan import *
def f(c):
    warnings.filterwarnings("ignore")
    try: return c, kiem(*c)
    except Exception as e: return c, repr(e)[:150]
goc={"chon":2,"vong":0,"lat":0,"cong":0,"nhom":0,"mang":0,"lau":0}
if __name__=="__main__":
    N=int(sys.argv[1]); viec=[(t,goc.get(t,42)) for t in KET_LUAN]+[(t,s) for s in range(100,100+N) for t in KET_LUAN]
    with ProcessPoolExecutor(12) as p: r=dict(p.map(f,viec,chunksize=2))
    for t in KET_LUAN: print(t,"gốc",r[t,goc.get(t,42)],"| đúng",sum(r[t,s] is True for s in range(100,100+N)),"/",N,[v for (a,_),v in r.items() if a==t and not isinstance(v,bool)][:1])
    json.dump([[*k,v] for k,v in r.items()],open("su_that.json","w"))
