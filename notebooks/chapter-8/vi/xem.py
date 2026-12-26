"""python xem.py <file> <việc> <seed> [dài]: in nhật ký một lượt"""
import json,sys
f,v,s=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); n=int((sys.argv+[300])[4])
d=next(d for d in map(json.loads,open(f)) if d["viec"]==v and d["seed"]==s)
for t in d["tin"][1:]:
    if t.get("content"): print(f"[{t['role']}]",t["content"][:n],"…" if len(t["content"])>n else "")
    for g in t.get("tool_calls") or []: print("  GỌI",g["function"]["name"],g["function"]["arguments"][:n])
