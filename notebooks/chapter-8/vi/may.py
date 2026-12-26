"""Nói chuyện với llama-server, có hoặc không kèm công cụ."""
import json
import urllib.request

MAY_CHU = "http://127.0.0.1:8088"


def gui(duong, **goi):
    yeu_cau = urllib.request.Request(
        MAY_CHU + duong, json.dumps(goi).encode(),
        {"Content-Type": "application/json"})
    with urllib.request.urlopen(yeu_cau, timeout=900) as ra:
        return json.load(ra)


def mo_ta(bo):                 # đổi sang JSON mà API cần
    return [{"type": "function", "function": {
        "name": ten, "description": lam_gi,
        "parameters": {
            "type": "object", "required": list(can),
            "properties": {
                k: {"type": "string", "description": v}
                for k, v in can.items()}}}}
            for ten, (_, lam_gi, can) in bo.items()]


def hoi_may(tin, bo=None, **them):
    goi = {"messages": tin, "temperature": 0.7,
           "max_tokens": 3000, **them}
    if bo:
        goi["tools"] = mo_ta(bo)
    return gui("/v1/chat/completions", **goi)
