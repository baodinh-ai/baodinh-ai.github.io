"""Vòng lặp agent: hỏi mô hình, chạy công cụ nó gọi, đưa kết quả lại."""
import json
import urllib.request

from cong_cu import BO

MAY_CHU = "http://127.0.0.1:8080"
DAN = """Bạn làm việc với code Python của một blog về machine learning.
Dùng công cụ để tìm bài, đọc code và chạy code.
Xong việc thì kết thúc bằng đúng một dòng bắt đầu bằng "Đáp án:"."""


def mo_ta(bo):                 # đổi sang dạng JSON mà API cần
    return [{"type": "function", "function": {
        "name": ten, "description": lam_gi,
        "parameters": {
            "type": "object", "required": list(can),
            "properties": {k: {"type": "string", "description": v}
                           for k, v in can.items()}}}}
            for ten, (_, lam_gi, can) in bo.items()]


def hoi_may(tin, bo=None, seed=0, **them):
    goi = {"messages": tin, "seed": seed, "temperature": 0.7,
           "max_tokens": 3000, **them}
    if bo:
        goi["tools"] = mo_ta(bo)
    yeu_cau = urllib.request.Request(
        f"{MAY_CHU}/v1/chat/completions", json.dumps(goi).encode(),
        {"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(yeu_cau, timeout=900))


def lam(bo, goi):              # chạy một lời gọi, lỗi cũng là chữ
    try:
        ham = bo[goi["name"]][0]
        return str(ham(**json.loads(goi["arguments"])))
    except Exception as e:
        return f"Lỗi {type(e).__name__}: {e}"


def chay(viec, bo=BO, dan=DAN, seed=0, toi_da=12, ghi=None):
    tin = [{"role": "system", "content": dan},
           {"role": "user", "content": viec}]
    for buoc in range(toi_da):
        ra = hoi_may(tin, bo, seed)
        if ghi is not None:
            ghi.append(ra)
        tra = ra["choices"][0]["message"]
        tin.append(tra)
        if not tra.get("tool_calls"):
            break
        for goi in tra["tool_calls"]:
            tin.append({"role": "tool", "tool_call_id": goi["id"],
                        "content": lam(bo, goi["function"])})
    return tin
