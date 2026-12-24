"""Thung lũng thông ngoài ô kính trong góc bàn ở trang chủ (components/desk-scene.tsx), dựng từ dữ liệu của các bài.

- Núi xa: 10.000 sai số ngẫu nhiên trong bài về phân phối xác suất, đếm theo từng khoảng nhỏ.
- Dãy núi giữa: giá nhà của 20.640 quận ở California (bài thống kê mô tả).
- Ba lớp đồi bên phải: 200 quận trong bài cross-validation. Mỗi quận là một cây, quận giá càng cao
  thì đứng càng cao trên đồi, nhà càng cũ thì cây càng lớn.
- Hai sườn đồi bên trái: sai số giảm dần khi chạy gradient descent và mini-batch, mỗi bước là một cây.
- 20 cây sát cửa kính: 20 căn nhà của cả series. Vị trí là diện tích, chiều cao là giá.
- Sao ban đêm: cũng 200 quận đó, theo kinh độ và vĩ độ.

Chạy: python tools/figures/scene.py
Kết quả: content/figures/scene.svg (viewBox 970 x 566). Màu lấy từ CSS.
"""
from pathlib import Path

import numpy as np
from sklearn.datasets import fetch_california_housing

W, H = 970, 566
OUT = Path(__file__).resolve().parents[2] / "content" / "figures"


def pine(x, base, h, tiers=3, slim=0.2):
    """Cây thông phẳng. Tọa độ tương đối cho gọn file."""
    w = h * slim
    pts = [(0, -h)]
    for i in range(1, tiers + 1):
        out = w * (0.3 + 0.7 * i / tiers)
        y = -h * (1 - i / tiers)
        pts += [(out, y)] + ([(out * 0.45, y - 0.02 * h)] if i < tiers else [])
    pts += [(-a, b) for a, b in pts[:0:-1]]
    pts = np.round(np.array(pts) + (x, base)).astype(int)
    return "M{} {}".format(*pts[0]) + "l" + " ".join(f"{a} {b}" for a, b in np.diff(pts, axis=0)) + "z"


sway = np.random.default_rng(7)  # cho hàng cây xê dịch một chút, khỏi đều như hàng rào


def hill(x, y, heights, cls, bank=None):
    """Một lớp đồi: mặt đất tô kín xuống đáy, trên lưng là hàng thông. bank là mép đồi đi xuống bờ sông."""
    edge = bank or f"M{x[0]:.0f} {H}"
    ground = edge + "".join(f"L{a:.0f} {b:.0f}" for a, b in zip(x, y)) + f"L{x[-1]:.0f} {H}Z"
    trees = "".join(pine(a + sway.uniform(-4, 4), b + 0.5 * h, h) for a, b, h in zip(x, y, heights))
    return f'<path class="{cls}" d="{ground}{trees}"/>'


def ridge(x, y, cls):
    return hill(x, y, [], cls)


def houses(n):
    rng = np.random.default_rng(seed=42)
    x = rng.uniform(30, 120, size=n)
    return x, 0.05 * x + 0.4 + rng.normal(0, 0.35, size=n)


def descent(batch, steps):
    """Log của MSE sau mỗi bước, bước 0,1, trên 10.000 căn (batch=None là dùng cả tập)."""
    x, y = houses(10_000)
    Z = np.column_stack([(x - x.mean()) / x.std(), np.ones(10_000)])
    order = np.random.default_rng(0).permutation(10_000)
    t, loss = np.zeros(2), []
    for s in range(steps):
        i = order if batch is None else order[s * batch:(s + 1) * batch]
        r = y[i] - Z[i] @ t
        loss.append(np.mean(r ** 2))
        t = t + 0.1 * 2 * Z[i].T @ r / len(r)
    loss = np.log(loss)
    return (loss - loss.min()) / (loss.max() - loss.min())


# Núi xa: phân phối chuẩn, 10.000 mẫu
rng = np.random.default_rng(seed=42)
rng.binomial(1, 0.3, size=10_000), rng.binomial(5, 0.3, size=10_000)
rng.choice(3, size=10_000, p=[0.5, 0.2, 0.3]), rng.uniform(0, 1, size=10_000)
noise = rng.normal(0, 0.35, size=10_000)
count, _ = np.histogram(noise, bins=np.linspace(-1.05, 1.05, 91))
far = ridge(np.linspace(210, 1010, 90), 345 - 285 * count / count.max(), "s-far")

# Dãy giữa: giá nhà California
housing = fetch_california_housing()
count, _ = np.histogram(housing.target, bins=np.linspace(0.1, 5.05, 71))
count = np.minimum(count, np.sort(count)[-2] * 1.02)
mid = ridge(np.linspace(-20, 1000, 70), 352 - 118 * count / count.max(), "s-mid")

# Đồi bên phải: 200 quận chia ngẫu nhiên thành ba lớp, mỗi lớp xếp từ rẻ tới đắt
idx = np.random.default_rng(seed=0).permutation(len(housing.target))[:200]
value, age = housing.target[idx], housing.data[idx, 1]
layers = [
    (56, 452, 362, 190, 34, "M440 566V372"),
    (64, 392, 398, 180, 42, "M330 566C330 470 350 420 380 402"),
    (80, 300, 468, 165, 56, "M352 566C330 530 268 500 286 474"),
]
right, start = [], 0
for i, (n, x0, y0, rise, size, bank) in enumerate(layers, 1):
    part = np.arange(start, start + n)[np.argsort(value[start:start + n])]
    start += n
    level = (value[part] - value.min()) / (value.max() - value.min())
    right.append(hill(np.linspace(x0, 985, n), y0 - rise * level, size * (0.7 + 0.6 * age[part] / 52), f"s-hill-{i}", bank))

# Đồi bên trái: gradient descent dùng cả tập (xa), mini-batch 32 căn (gần)
tall = lambda n, size: size * sway.uniform(0.7, 1.25, n)
left_far = hill(np.linspace(-10, 452, 44), 366 - 165 * descent(None, 44), tall(44, 42), "s-hill-1")
left_near = hill(np.linspace(-14, 176, 16), 500 - 215 * descent(32, 16), tall(16, 66), "s-hill-3", "M-14 566")
left_near = left_near.replace(f"L176 {H}Z", f"L120 {H}Z")

# Sông chảy từ chân núi, lượn qua giữa hai sườn đồi rồi ra phía cửa sổ
river = ('<path class="s-river" d="M456 366C430 384 330 384 236 410C150 436 118 480 40 566H380C340 520 288 500 296 470C308 436 420 420 484 372Z"/>'
         '<path class="s-ripple" d="M352 396h58M284 412h84M232 428h70M196 448h92M214 468h56M150 490h96M176 512h108M116 536h130"/>')

# 20 căn nhà sát cửa kính
area, price = houses(20)
at = 14 + (area - area.min()) / (area.max() - area.min()) * 940
front = f'<path class="s-front" d="{"".join(pine(a, H + 6, 34 * p, tiers=5, slim=0.19) for a, p in zip(at, price))}"/>'

# Bản đồ California đúng tỉ lệ (kinh độ co lại theo cos vĩ độ), ở khoảng trời bên trái ngọn núi
lat, lon = housing.data[idx, 6], housing.data[idx, 7]
k = 180 / (lat.max() - lat.min())
sx, sy = 118 + (lon - lon.min()) * np.cos(np.radians(37)) * k, 224 - (lat - lat.min()) * k
stars = '<path class="s-stars" d="' + "".join(f"M{a:.0f} {b:.0f}h0" for a, b in zip(sx, sy)) + '"/>'
moon = '<circle class="s-moon" cx="348" cy="92" r="19"/>'

svg = "".join([stars, moon, far, '<path class="s-mist" d="M-20 200H1000V360H-20Z"/>', mid, left_far, right[0], river, right[1], left_near, right[2], front])
(OUT / "scene.svg").write_text(svg + "\n")
print(len(svg), "B")
