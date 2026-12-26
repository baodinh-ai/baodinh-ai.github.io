import json
import sys

from cong_cu import BO
from tac_tu import mo_ta

BAN = "2026-07-28"
META = "io.modelcontextprotocol/"
BO = {t: BO[t] for t in ("tim_bai", "doc_code")}


def xu_ly(cach, p):
    m = p.get("_meta", {})
    ban = m.get(META + "protocolVersion")
    if not ban or META + "clientCapabilities" not in m:
        return -32602, "Invalid params: _meta"
    if ban != BAN:
        return -32022, "Unsupported protocol version", {
            "supported": [BAN], "requested": ban}
    if cach == "server/discover":
        return {"supportedVersions": [BAN],
                "capabilities": {"tools": {}},
                "ttlMs": 3_600_000, "cacheScope": "public"}
    if cach == "tools/list":
        ds = [t["function"] for t in mo_ta(BO)]
        return {"tools": [{"name": t["name"],
                           "description": t["description"],
                           "inputSchema": t["parameters"]}
                          for t in ds],
                "ttlMs": 3_600_000, "cacheScope": "public"}
    if cach == "tools/call":
        try:
            chu = BO[p["name"]][0](**p.get("arguments", {}))
            loi = False
        except Exception as e:
            chu, loi = f"Lỗi {type(e).__name__}: {e}", True
        return {"content": [{"type": "text", "text": chu}],
                "isError": loi}
    return -32601, "Method not found"


for dong in sys.stdin:
    tin = json.loads(dong)
    if "id" not in tin:        # thông báo thì không trả lời
        continue
    kq = xu_ly(tin["method"], tin.get("params", {}))
    ra = {"jsonrpc": "2.0", "id": tin["id"]}
    if isinstance(kq, tuple):
        ra["error"] = dict(
            zip(("code", "message", "data"), kq))
    else:
        ra["result"] = {
            "resultType": "complete", **kq, "_meta": {
                META + "serverInfo": {"name": "blog",
                                      "version": "1.0"}}}
    print(json.dumps(ra, ensure_ascii=False), flush=True)
