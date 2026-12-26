"""8.5: bốn cách điều khiển cùng một agent."""
import re

from cong_cu import BO, BAI, chay_python, doc_code, tim_bai
from may import hoi_may
from tac_tu import DAN, chay, vong
from viec import dap_an, khong_nguon


def noi(tin, bo=None, seed=0, ghi=None, **them):
    ra = hoi_may(tin, bo, seed=seed, **them)
    if ghi is not None:
        ghi.append(ra)
    return ra["choices"][0]["message"]


def bang_loi(viec, seed=0, ghi=None):   # kế hoạch bằng lời
    tin = [{"role": "system", "content": DAN},
           {"role": "user", "content": viec +
            "\n\nTrước hết chỉ viết kế hoạch ba đến năm bước, "
            "chưa làm gì cả."}]
    tin.append(noi(tin, BO, seed, ghi, tool_choice="none"))
    tin.append({"role": "user",
                "content": "Giờ làm theo kế hoạch đó."})
    return vong(tin, BO, seed, ghi=ghi)


def tach_code(tra):            # khối ```python cuối cùng
    khoi = re.findall(r"```(?:python)?\n(.*?)```",
                      tra["content"], re.S)
    return khoi[-1] if khoi else None


def bang_code(viec, seed=0, ghi=None):  # kế hoạch là code
    from cong_cu_moi import chay_co_san
    tin = [{"role": "user", "content": viec +
            "\n\nViết một chương trình Python làm hết việc này "
            "trong một lần chạy. Có sẵn hai hàm: "
            "tim_bai(tu_khoa) trả về các dòng 'slug: tựa bài', "
            "doc_code(slug) trả về code của bài dưới dạng "
            "chuỗi; sửa chuỗi đó rồi dùng exec để chạy. Chỉ "
            "trả về một khối ```python."}]
    tra = noi(tin, None, seed, ghi)
    tin.append(tra)
    code = tach_code(tra)
    ra = chay_co_san(code) if code else "Không thấy code."
    tin.append({"role": "tool", "tool_call_id": "1",
                "content": ra})
    hoi = [tin[0], tra, {"role": "user", "content":
           f"Chương trình in ra:\n{ra}\n\nTrả lời việc ban đầu "
           'bằng đúng một dòng bắt đầu bằng "Đáp án:".'}]
    tin.append(noi(hoi, None, seed, ghi))
    return tin


def co_kiem(viec, seed=0, ghi=None):    # code kiểm tra đáp án
    tin = [{"role": "system", "content": DAN},
           {"role": "user", "content": viec}]
    for lan in range(3):
        vong(tin, BO, seed, ghi=ghi,
             toi_da=12 if lan == 0 else 6)
        if tin[-1]["role"] == "tool" or lan == 2:
            break
        la = khong_nguon(tin)
        if not dap_an(tin):
            nhac = 'Chưa có dòng "Đáp án:".'
        elif la:
            so = ", ".join(f"{v:g}" for v in la)
            nhac = (f"Các số {so} trong đáp án không có trong "
                    "kết quả công cụ nào. Chạy code để có "
                    "chúng, rồi trả lời lại.")
        elif not any(m["role"] == "tool" for m in tin):
            nhac = ("Chưa dùng công cụ nào. Hãy tìm và chạy "
                    "code trước.")
        else:
            break
        tin.append({"role": "user", "content": nhac})
    return tin


def co_dinh(viec, seed=0, ghi=None):    # các bước do mình viết
    tin = [{"role": "user", "content": viec}]
    ds = tim_bai(viec)
    tin.append({"role": "tool", "tool_call_id": "1",
                "content": ds})
    chon = noi([{"role": "user", "content":
        f"Việc: {viec}\n\nCác bài:\n{ds}\n\nBài nào có code cần "
        "cho việc này? Chỉ ghi slug, hoặc ghi KHÔNG nếu không "
        "bài nào đúng chủ đề."}],
        None, seed, ghi, max_tokens=60)["content"]
    slug = next((s for s in sorted(BAI, key=len, reverse=True)
                 if s in chon), None)
    if slug is None:
        return tin + [{"role": "assistant", "content":
                       "Đáp án: blog không có bài này"}]
    code = doc_code(slug)
    tin.append({"role": "tool", "tool_call_id": "2",
                "content": code})
    hoi = [{"role": "user", "content":
            f"Code của bài:\n```python\n{code}\n```\n\nViệc: {viec}"
            "\n\nViết một chương trình Python đầy đủ, chạy cả "
            "bản gốc lẫn bản đã sửa nếu cần so, và in ra mọi "
            "con số cần để trả lời. Chỉ trả về một khối "
            "```python."}]
    for _ in range(3):
        tra = noi(hoi, None, seed, ghi)
        code = tach_code(tra)
        ra = chay_python(code) if code else "Không thấy code."
        hoi += [tra, {"role": "user",
                      "content": "In ra:\n" + ra}]
        tin.append({"role": "tool", "tool_call_id": "3",
                    "content": ra})
        if "Error" not in ra and code:
            break
        hoi[-1]["content"] += "\nSửa lại và gửi cả chương trình."
    hoi[-1]["content"] += (f"\n\nTrả lời: {viec}\nĐúng một "
                           'dòng bắt đầu bằng "Đáp án:".')
    tin.append(noi(hoi, None, seed, ghi))
    return tin


CACH = {"tung_buoc": chay, "bang_loi": bang_loi,
        "bang_code": bang_code, "co_kiem": co_kiem,
        "co_dinh": co_dinh}
