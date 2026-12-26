import json

from cong_cu import BO
from may import hoi_may, mo_ta

DAN = """Bạn làm việc với code Python của một blog \
về machine learning.
Dùng công cụ để tìm bài, đọc code và chạy code.
Xong việc thì kết thúc bằng đúng một dòng \
bắt đầu bằng "Đáp án:"."""


def lam(bo, goi):              # lỗi cũng trả về thành chữ
    try:
        ham = bo[goi["name"]][0]
        return str(ham(**json.loads(goi["arguments"])))
    except Exception as e:
        return f"Lỗi {type(e).__name__}: {e}"


def vong(tin, bo=BO, seed=0, toi_da=12, ghi=None):
    for buoc in range(toi_da):
        ra = hoi_may(tin, bo, seed=seed)
        if ghi is not None:    # để đếm token và thời gian
            ghi.append(ra)
        tra = ra["choices"][0]["message"]
        tin.append(tra)
        if not tra.get("tool_calls"):
            break
        for goi in tra["tool_calls"]:
            tin.append({"role": "tool",
                        "tool_call_id": goi["id"],
                        "content": lam(bo, goi["function"])})
    return tin


def chay(viec, bo=BO, dan=DAN, **them):
    tin = [{"role": "system", "content": dan},
           {"role": "user", "content": viec}]
    return vong(tin, bo, **them)
