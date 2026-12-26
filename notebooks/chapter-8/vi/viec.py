"""Mười hai việc có đáp án, và máy chấm."""
import json
import re

# đề, các số phải có trong đáp án, mẫu chữ phải có
VIEC = {
    1: ("Trong bài tự cài đặt gradient descent, với eta = 0,9 thì "
        "MSE sau 30 bước là bao nhiêu?", [0.07195], ""),
    2: ("Trong bài AdaBoost, 50 vòng đúng bao nhiêu phần trăm "
        "trên tập test?", [95.1], ""),
    3: ("Bài về GAN trên blog dùng learning rate bao nhiêu?",
        [], r"(không|chưa) (có|tìm thấy|thấy)( bất kỳ| một)? bài"),
    4: ("Chạy lại ví dụ đoán giá nhà của bài hồi quy tuyến tính "
        "đầu tiên với 500 căn thay vì 20 căn. Giá dự đoán của căn "
        "75 m² đổi từ bao nhiêu thành bao nhiêu tỷ?",
        [4.20, 4.13], ""),
    5: ("Trong ví dụ đoán giá nhà của bài hồi quy tuyến tính đầu "
        "tiên, đổi seed từ 42 thành 7 thì căn 75 m² được đoán bao "
        "nhiêu tỷ?", [3.96], ""),
    6: ("Trong bài về định lý Bayes, nếu tỉ lệ mắc bệnh là 2% thay "
        "vì 1% thì trong số người dương tính có bao nhiêu phần trăm "
        "mắc bệnh thật?", [(27.94, 27.91)], ""),
    7: ("Trong bài tự cài đặt gradient descent có đoạn code tự "
        "dừng khi gradient đủ ngắn. Nếu đổi eta ở đó thành 0,05 thì "
        "nó dừng ở bước nào?", [154], ""),
    8: ("Trong bài overfitting, nếu có 200 căn nhà thay vì số căn "
        "trong bài thì đa thức bậc 9 có MSE bao nhiêu trên nhà mới?",
        [(0.1453, 0.135)], ""),   # bài có sẵn một bảng 200 căn
    9: ("Trong bài về định lý Bayes, cách nào làm tăng tỉ lệ bệnh "
        "thật trong số người dương tính nhiều hơn: tăng độ nhạy lên "
        "99%, hay giảm dương tính giả xuống 1%? Ghi cả hai tỉ lệ.",
        [(48.97, 49.47), (16.67, 16.79)], ""),
    10: ("Trong ví dụ đoán giá nhà của bài hồi quy tuyến tính đầu "
         "tiên, thử 20, 50, 500 và 2000 căn. Số căn nào cho hệ số w "
         "gần 0,05 nhất, và w lúc đó là bao nhiêu?",
         [2000, 0.0501], ""),
    11: ("Trong bài AdaBoost, nếu nhiễu của dữ liệu là 0,3 thay vì "
         "0,2 thì 200 vòng có còn đúng hơn 50 vòng trên tập test "
         "không? Ghi cả hai tỉ lệ.", [89.9, 90.2], ""),
    12: ("Trong bài k-means, nếu các nhóm điểm loang rộng hơn, độ "
         "lệch chuẩn 0,8 thay vì 0,5, thì điểm silhouette chọn bao "
         "nhiêu nhóm?", [2], ""),
}
SAU_VIEC = [3, 4, 6, 7, 9, 11]


def cac_so(van):               # mỗi số: các cách đọc (giá trị, số lẻ)
    ra = []
    for s in re.findall(r"(?<![\w.,])\d+(?:[.,]\d+)*", van):
        phan = re.split("[.,]", s)
        cach = []
        if len(phan) <= 2:     # 4,20 hay 4.20
            le = len(phan[1]) if len(phan) == 2 else 0
            cach.append((float(".".join(phan)), le))
        if phan[0] != "0" and len(phan) > 1 and all(
                len(p) == 3 for p in phan[1:]):
            cach.append((float("".join(phan)), 0))   # 2.000
        ra.append(cach)
    return ra


def khop(cach, gia_tri, nhieu=9):   # 0,2794 và 27,94% là một
    return any(abs(so - v) <= 0.501 * 10 ** -min(le, nhieu) + 1e-9
               for so, le in cach
               for v in (gia_tri, 100 * gia_tri, gia_tri / 100))


def dap_an(tin):               # đoạn sau "Đáp án:" cuối cùng
    van = tin[-1].get("content") or ""
    manh = re.split(r"\**Đáp án\**\s*:", van, flags=re.I)
    return manh[-1].strip(" *\n") if len(manh) > 1 else ""


def so_chu(so, le):            # 0,0501 có 3 chữ số có nghĩa
    return len(str(round(abs(so) * 10 ** le)))


def dung(so_viec, tin):        # chỉ nhìn đáp án, cho phép làm tròn
    _, can, mau = VIEC[so_viec]
    ra, it = dap_an(tin), 3 if so_viec in (4, 5, 8, 10, 11) else 2
    co = lambda v: any(        # số nguyên thì phải đúng hẳn
        any(so == v for so, _ in cach) if isinstance(v, int) else
        khop([c for c in cach
              if so_chu(*c) >= min(it, so_chu(v, do_le(v)))],
             v, do_le(v)) for cach in cac_so(ra))
    du = all(any(map(co, v if isinstance(v, tuple) else (v,)))
             for v in can)
    return bool(ra) and du and bool(re.search(mau, ra, re.I))


def do_le(v):                  # 4,2 trong VIEC nghĩa là 4,20
    s = str(v).split(".")
    return max(2 if v < 10 else 0, len(s[1])) if len(s) > 1 else 0


def khong_nguon(tin):          # số trong đáp án mà không đâu có
    da_thay = " ".join(t["content"] for t in tin
                       if t["role"] in ("tool", "user"))
    thay = {v for cach in cac_so(da_thay) for v, _ in cach}
    return [cach[0][0] for cach in cac_so(dap_an(tin))
            if cach and not any(khop(cach, v) for v in thay)]
