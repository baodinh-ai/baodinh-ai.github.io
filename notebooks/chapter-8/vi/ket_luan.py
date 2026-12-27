"""8.9: mười hai kết luận trên blog, và cách kiểm từng cái bằng code."""
import contextlib
import io
import re

import numpy as np

from cong_cu import doc_code

# tên: (bài, đoạn cần đổi seed, kết luận, phép kiểm trên biến và chữ in ra)
KET_LUAN = {
    "gia": ("ml-la-gi-hoi-quy-tuyen-tinh", "default_rng(seed=42)",
            "giá đoán cho căn 75 m² lệch không quá 0,1 tỷ so với giá "
            "theo công thức là 4,15 tỷ",
            lambda g, o: abs(g["du_doan"](75, g["w"], g["b"]) - 4.15) <= .1),
    "he_so": ("linear-regression-with-many-features", "default_rng(seed=42)",
              "hệ số của số phòng là số dương",
              lambda g, o: float(re.search(
                  r"\n\[ *(-?\d\S*) +(-?\d\S*) +\S+ +\S+ *\]", o)[2]) > 0),
    "bac15": ("overfitting-train-validation-test", "default_rng(seed=42)",
              "trên 1.000 căn mới, đa thức bậc 15 sai nhiều hơn bậc 1",
              lambda g, o: g["mse"](g["dt_moi"], g["gia_moi"], g["mo_hinh"][15])
              > g["mse"](g["dt_moi"], g["gia_moi"], g["mo_hinh"][1])),
    "chon": ("overfitting-train-validation-test", "default_rng(seed=2)",
             "tập validation 20 căn chọn đa thức bậc 3 trở xuống",
             lambda g, o: g["chon"] <= 3),
    "lasso": ("regularization-ridge-lasso-elastic-net",
              "default_rng(seed=42)", "với λ = 0,01, Lasso sai ít hơn "
              "Ridge trên nhà mới",
              lambda g, o: float(re.search(r"Lasso trên nhà mới: ([\d.]+)", o)[1])
              < float(re.search(r"λ = 0\.01 .*nhà mới ([\d.]+)", o)[1])),
    "logistic": ("logistic-regression", "default_rng(seed=42)",
                 "trên 10.000 căn mới, mô hình thua cách biết trước công "
                 "thức chưa tới 1 điểm phần trăm",
                 lambda g, o: float(re.search(r"trước công thức: ([\d.]+)", o)[1])
                 - float(re.search(r"10\.000 căn mới: ([\d.]+)", o)[1]) < 1),
    "vong": ("adaboost", "noise=0.2, random_state=0",
             "200 vòng đúng hơn 50 vòng trên tập test",
             lambda g, o: (lambda a: a[1] > a[0])([float(v) for v in re.findall(
                 r"(?: 50|200) vòng: train.*test ([\d.]+)", o)])),
    "lat": ("adaboost", "default_rng(seed=0)",
            "khi khoảng 10% nhãn bị lật, 200 vòng không đúng hơn 50 vòng "
            "trên tập test",
            lambda g, o: (lambda a: a[1] <= a[0])([float(v) for v in re.findall(
                r"(?: 50|200) vòng: chúng.*test ([\d.]+)", o)])),
    "cong": ("k-means-clustering", "default_rng(seed=0)\ngoc",
             "k-means++ về được kết quả tốt nhất nhiều lần hơn chọn tâm "
             "ngẫu nhiên",
             lambda g, o: (lambda a: a[1] > a[0])([float(v) for v in re.findall(
                 r": (\d+)% số lần", o)])),
    "nhom": ("k-means-clustering", "default_rng(seed=0)\ngoc",
             "điểm silhouette cao nhất ở k = 3",
             lambda g, o: np.argmax([float(v) for v in re.findall(
                 r"silhouette ([\d.]+)", o)[:7]]) == 1),
    "mang": ("first-neural-network", "noise=0.2, random_state=0",
             "ở bước 1.500, mạng nơ-ron đúng hơn logistic ít nhất 5 điểm "
             "phần trăm trên test",
             lambda g, o: float(re.search(r"bước 1500.*test ([\d.]+)", o)[1])
             - float(re.search(r"logistic: ([\d.]+)", o)[1]) >= 5),
    "lau": ("first-neural-network", "noise=0.2, random_state=0",
            "học tới bước 1.500 thì đúng trên test không bằng dừng ở bước "
            "500",
            lambda g, o: float(re.search(r"bước 1500.*test ([\d.]+)", o)[1])
            < float(re.search(r"bước  500.*test ([\d.]+)", o)[1])),
}


def doi_seed(ten, seed):       # code của bài, chỉ khác một seed
    slug, cu, _, _ = KET_LUAN[ten]
    code = doc_code(slug)
    assert code.count(cu) >= 1, (ten, cu)
    moi = re.sub(r"(seed|random_state)=\d+",
                 lambda m: f"{m[1]}={seed}", cu, count=1)
    return code.replace(cu, moi, 1)


def kiem(ten, seed):           # tự chạy, không qua agent
    ra, g = io.StringIO(), {"__name__": "x"}
    code = doi_seed(ten, seed)
    if ten in ("cong", "nhom"):      # bỏ phần nén ảnh cho nhanh
        code = code.split("from sklearn.datasets import load_sample")[0]
    if ten == "he_so":               # phần sau có seed làm code sập
        code = code.split("feet =")[0]
    if ten in ("mang", "lau"):
        code = code.split("W1, W2 =")[0]
    with contextlib.redirect_stdout(ra):
        exec(code, g)
    return bool(KET_LUAN[ten][3](g, ra.getvalue()))
