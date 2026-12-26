import json
import sys

from llm import describe
from tools import TOOLS

VERSION = "2026-07-28"
META = "io.modelcontextprotocol/"
TOOLS = {t: TOOLS[t] for t in ("find_posts", "read_code")}


def handle(method, p):
    meta = p.get("_meta", {})
    asked = meta.get(META + "protocolVersion")
    if not asked or META + "clientCapabilities" not in meta:
        return -32602, "Invalid params: _meta"
    if asked != VERSION:
        return -32022, "Unsupported protocol version", {
            "supported": [VERSION], "requested": asked}
    if method == "server/discover":
        return {"supportedVersions": [VERSION],
                "capabilities": {"tools": {}},
                "ttlMs": 3_600_000, "cacheScope": "public"}
    if method == "tools/list":
        tools = [t["function"] for t in describe(TOOLS)]
        return {"tools": [{"name": t["name"],
                           "description": t["description"],
                           "inputSchema": t["parameters"]}
                          for t in tools],
                "ttlMs": 3_600_000, "cacheScope": "public"}
    if method == "tools/call":
        try:
            use = TOOLS[p["name"]][0]
            text, bad = use(**p.get("arguments", {})), False
        except Exception as e:
            text, bad = f"Error {type(e).__name__}: {e}", True
        return {"content": [{"type": "text", "text": text}],
                "isError": bad}
    return -32601, "Method not found"


for line in sys.stdin:
    message = json.loads(line)
    if "id" not in message:    # notifications get no reply
        continue
    result = handle(message["method"],
                    message.get("params", {}))
    reply = {"jsonrpc": "2.0", "id": message["id"]}
    if isinstance(result, tuple):
        reply["error"] = dict(
            zip(("code", "message", "data"), result))
    else:
        reply["result"] = {
            "resultType": "complete", **result, "_meta": {
                META + "serverInfo": {"name": "blog",
                                      "version": "1.0"}}}
    print(json.dumps(reply, ensure_ascii=False), flush=True)
