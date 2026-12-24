"""Vẽ hình cho từng bài từ chính dữ liệu và seed trong bài đó.

Chạy: python tools/figures/build.py   (cần numpy, scikit-learn; California Housing tự tải về cache)
Kết quả: content/figures/<slug tiếng Anh>.svg, được nhúng thẳng vào HTML nên màu lấy từ CSS.
Mỗi hình chỉ dùng năm lớp: f-line (nét phụ), f-key (nét chính), f-dot, f-key-dot, f-area.
"""
import json
from pathlib import Path

import numpy as np

W, H = 480, 300
OUT = Path(__file__).resolve().parents[2] / "content" / "figures"


def num(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def line(points, cls="f-line", close=False):
    d = "M" + "L".join(f"{num(x)} {num(y)}" for x, y in points) + ("Z" if close else "")
    return f'<path class="{cls}" d="{d}"/>'


def dots(points, cls="f-dot", r=5):
    """Mỗi chấm là một nét dài 0 với đầu tròn, gộp chung một path cho nhẹ."""
    d = "".join(f"M{num(x)} {num(y)}h0" for x, y in points)
    return f'<path class="{cls}" stroke-width="{num(2 * r)}" d="{d}"/>'


def scale(lo, hi, a, b):
    return lambda v: a + (np.asarray(v, float) - lo) / (hi - lo) * (b - a)


def arrow(a, b, cls):
    a, b = np.array(a, float), np.array(b, float)
    u = (b - a) / np.linalg.norm(b - a)
    n = np.array([-u[1], u[0]])
    return line([a, b], cls) + line([b - 15 * u + 9 * n, b, b - 15 * u - 9 * n], cls)


captions = {}


def save(slug, caption, *parts):
    """caption hiện cạnh hình lớn ở đầu trang chủ, khi bài này là bài mới nhất."""
    body = "".join(parts)
    captions[slug] = caption
    (OUT / f"{slug}.svg").write_text(body + "\n")
    print(f"{slug:48s} {len(body):6d} B")


def houses(n=20):
    rng = np.random.default_rng(seed=42)
    x = rng.uniform(30, 120, size=n)
    return x, 0.05 * x + 0.4 + rng.normal(0, 0.35, size=n)


def linear_regression():
    x, y = houses()
    w, b = np.linalg.lstsq(np.column_stack([x, np.ones(20)]), y, rcond=None)[0]
    X, Y = scale(25, 125, 20, 460), scale(1.3, 7, 280, 20)
    drops = "".join(line([(X(a), Y(v)), (X(a), Y(w * a + b))]) for a, v in zip(x, y))
    save("machine-learning-with-linear-regression",
         "Twenty houses, area against price, and the line that fits them best.",
         drops,
         line([(X(a), Y(w * a + b)) for a in (-120, 280)], "f-key"), dots(zip(X(x), Y(y))))


def overfitting():
    x, y = houses()
    powers = lambda v, d: np.vander((np.asarray(v) - 75) / 45, d + 1, increasing=True)
    fit = lambda d: np.linalg.lstsq(powers(x, d), y, rcond=None)[0]
    grid = np.linspace(x.min(), x.max(), 420)
    X, Y = scale(x.min(), x.max(), 24, 456), scale(0, 8, 290, 10)
    curve = np.clip(powers(grid, 15) @ fit(15), -4, 12)
    ends = np.array([x.min(), x.max()])
    save("overfitting-train-validation-test",
         "A degree 15 polynomial fitted to 20 houses. The thin line is the straight-line fit.",
         line(zip(X(ends), Y(powers(ends, 1) @ fit(1)))),
         line(zip(X(grid), Y(curve)), "f-key"), dots(zip(X(x), Y(y))))


def many_features():
    n = 20
    rng = np.random.default_rng(seed=42)
    area = rng.uniform(30, 120, size=n)
    extra = np.random.default_rng(seed=0)
    rooms = np.clip(np.round(area / 30 + extra.normal(0, 0.6, size=n)), 1, None)
    age = extra.integers(0, 31, size=n)
    clean = 0.05 * area + 0.2 * rooms - 0.03 * age + 0.4
    A = np.column_stack([area, rooms, age, np.ones(n)])
    noise = np.random.default_rng(seed=7)
    w = np.array([np.linalg.solve(A.T @ A, A.T @ (clean + noise.normal(0, 0.35, size=n))) for _ in range(300)])
    X, Y = scale(w[:, 0].min(), w[:, 0].max(), 24, 456), scale(w[:, 1].min(), w[:, 1].max(), 284, 16)
    save("linear-regression-with-many-features",
         "The same 20 houses refit 300 times with new noise. When the weight for area goes up, the one for rooms goes down.",
         line([(-600, Y(0.2)), (1200, Y(0.2))]), line([(X(0.05), -400), (X(0.05), 800)]),
         dots(zip(X(w[:, 0]), Y(w[:, 1])), r=3.5), dots([(X(0.05), Y(0.2))], "f-key-dot", 11))


def gradient_descent():
    x, y = houses()
    z = (x - x.mean()) / x.std()
    def history(eta, steps=14):
        t, h = np.zeros(2), []
        for _ in range(steps + 1):
            r = y - (t[0] * z + t[1])
            h.append(np.mean(r ** 2))
            t = t + 2 * eta * np.array([np.mean(r * z), np.mean(r)])
        return h
    k = np.arange(15)
    X, Y = scale(0, 14, 26, 454), scale(0, 45, 284, 14)
    save("implementing-gradient-descent-from-scratch",
         "Error after each step with a learning rate of 0.1. At 0.01 it crawls, and at 1.1 it blows up.",
         *[line(zip(X(k), Y(history(e)))) for e in (0.01, 1.1)],
         line(zip(X(k), Y(history(0.1))), "f-key"), dots(zip(X(k), Y(history(0.1))), "f-key-dot", 5))


def sgd():
    n = 10_000
    x, y = houses(n)
    Z = np.column_stack([(x - x.mean()) / x.std(), np.ones(n)])
    best = np.linalg.lstsq(Z, y, rcond=None)[0]
    order = np.random.default_rng(0).permutation(n)
    t, path = np.zeros(2), [np.zeros(2)]
    for i in order[:420]:
        t = t + 0.01 * 2 * (y[i] - Z[i] @ t) * Z[i]
        path.append(t)
    path = np.array(path)
    # Trục ngang là b, trục dọc là w, cùng tỉ lệ: đường mức của MSE là các vòng tròn đồng tâm.
    s = 84
    cx, cy = 388, 138
    P = [(cx + (b - best[1]) * s, cy - (w - best[0]) * s) for w, b in path]
    rings = "".join(f'<circle class="f-line" cx="{cx}" cy="{cy}" r="{num(r * s)}"/>' for r in np.arange(0.5, 6.6, 0.5))
    save("stochastic-and-mini-batch-gradient-descent",
         "The first 420 steps of SGD, one house at a time. Every point on a ring has the same error.",
         rings, line(P, "f-key"),
         dots([P[0]], "f-key-dot", 7), dots([(cx, cy)], "f-dot", 6))


def cross_validation():
    perm = np.random.default_rng(0).permutation(200)[:200]
    fold = np.empty(200, int)
    for k, idx in enumerate(np.array_split(perm, 5)):
        fold[idx] = k
    # 200 quận đầu tiên xếp thành lưới 25 x 8; mỗi hình tô nhóm giữ lại của lần chia đầu tiên.
    pts = [(24 + (i % 20) * 22.7, 24 + (i // 20) * 28) for i in range(200)]
    save("cross-validation-and-regression-metrics",
         "The 200 districts in the post. The large dots are the 40 held out in the first of five folds.",
         dots([p for p, f in zip(pts, fold) if f], "f-dot", 5),
         dots([p for p, f in zip(pts, fold) if not f], "f-key-dot", 9))


def vectors():
    X, Y = scale(0, 10, 40, 460), scale(0, 5.4, 270, 20)
    p = lambda v: (float(X(v[0])), float(Y(v[1])))
    a, c = (7.5, 3), (8.5, 4)  # diện tích tính theo chục m², đúng cách đổi đơn vị trong bài
    save("vectors-and-dot-products",
         "Two houses as arrows, and the change that takes you from one to the other.",
         line([(X(0), 10), (X(0), Y(0)), (470, Y(0))]),
         arrow(p((0, 0)), p(a), "f-line"), arrow(p((0, 0)), p(c), "f-key"), arrow(p(a), p(c), "f-line"))


def matrices():
    q = np.array([[1, 0], [2, 0], [2, 1], [1, 1]])
    R, S = np.array([[0, -1], [1, 0]]), np.diag([2, 0.5])
    s, ox, oy = 86, 110, 236
    p = lambda m: [(ox + x * s, oy - y * s) for x, y in m]
    save("matrices-and-matrix-multiplication",
         "The gray square after a rotation and after a stretch.",
         line([(-900, oy), (1400, oy)]), line([(ox, -400), (ox, 800)]),
         line(p(q), "f-area", True), line(p(q), "f-line", True), line(p(q @ R.T), "f-key", True),
         line(p(q @ S.T), "f-key", True))


def eigenvectors():
    t, noise = np.random.default_rng(seed=42).normal(size=(2, 48))
    pts = np.column_stack([2 * t + 4, t + 0.45 * noise + 3])
    c = pts.mean(axis=0)
    Z = pts - c
    v = np.linalg.eigh(Z.T @ Z / 47)[1][:, -1]
    proj = c + (Z @ v)[:, None] * v
    s = 47
    p = lambda m: [(240 + (x - c[0]) * s, 150 - (y - c[1]) * s) for x, y in np.atleast_2d(m)]
    save("eigenvectors-and-eigenvalues",
         "The 48 points in the post and the direction in which they spread the most.",
         "".join(line([p(a)[0], p(b)[0]]) for a, b in zip(pts, proj)),
         line(p(c + np.array([[-16], [16]]) * v), "f-key"), dots(p(pts), r=4.5))


def derivatives():
    x, y = houses()
    f = lambda w: np.mean((y[:, None] - (np.outer(x, np.atleast_1d(w)) + 0.4)) ** 2, axis=0)
    X, Y = scale(0.028, 0.072, 20, 460), scale(-0.35, 2.6, 285, 15)
    g = np.linspace(0.026, 0.074, 90)
    w0, slope = 0.04, -2 * np.mean((y - (0.04 * x + 0.4)) * x)
    tan = np.array([0.0285, 0.0515])
    save("derivatives-and-gradients",
         "Error as the slope changes, with the tangent at 0.04.",
         line(zip(X(g), Y(f(g)))),
         line(zip(X(tan), Y(f(w0) + slope * (tan - w0))), "f-key"),
         dots([(X(w0), Y(f(w0))[0])], "f-key-dot", 8))


def statistics():
    from sklearn.datasets import fetch_california_housing
    y = fetch_california_housing().target
    edges = np.arange(0, 5.26, 0.25)
    h, _ = np.histogram(y, bins=edges)
    X, Y = scale(0, 5.25, 20, 460), scale(0, h.max(), 285, 20)
    top = [(20, 285)]
    for a, b, n in zip(edges[:-1], edges[1:], h):
        top += [(X(a), Y(n)), (X(b), Y(n))]
    top.append((460, 285))
    save("descriptive-statistics",
         "House values in 20,640 California districts. The thick line is the mean and the thin one is the median.",
         line(top, "f-area", True), line(top),
         line([(X(np.median(y)), 285), (X(np.median(y)), 8)], "f-line"),
         line([(X(y.mean()), 285), (X(y.mean()), 8)], "f-key"))


def bayes():
    # Trong 10.000 người có 590 người dương tính, 95 người thật sự mắc bệnh.
    positives, sick = round(10_000 * (0.01 * 0.95 + 0.99 * 0.05)), round(10_000 * 0.01 * 0.95)
    pts = [(17 + (i // 19) * 14.4, 15 + (i % 19) * 15) for i in range(positives)]
    save("probability-and-bayes-rule",
         "Out of 10,000 people, 590 test positive. The large dots are the 95 who are actually sick.",
         dots(pts[sick:], "f-dot", 3), dots(pts[:sick], "f-key-dot", 5.5))


def distributions():
    size, sigma = 10_000, 0.35
    rng = np.random.default_rng(seed=42)
    rng.binomial(1, 0.3, size=size), rng.binomial(5, 0.3, size=size)
    rng.choice(3, size=size, p=[0.5, 0.2, 0.3]), rng.uniform(0, 1, size=size)
    limits = np.arange(-6, 7) * sigma / 2
    counts, _ = np.histogram(rng.normal(0, sigma, size=size), bins=limits)
    g = np.linspace(-3.4, 3.4, 120) * sigma
    curve = size * (sigma / 2) * np.exp(-(g / sigma) ** 2 / 2) / (sigma * np.sqrt(2 * np.pi))
    X, Y = scale(-3.3 * sigma, 3.3 * sigma, 20, 460), scale(0, 2050, 284, 16)
    boxes = "".join(line([(X(a), 284), (X(a), Y(c)), (X(b), Y(c)), (X(b), 284)], "f-area", True) +
                    line([(X(a), 284), (X(a), Y(c)), (X(b), Y(c)), (X(b), 284)])
                    for a, b, c in zip(limits[:-1], limits[1:], counts))
    save("probability-distributions",
         "Ten thousand random errors and the normal curve they came from.",
         boxes, line(zip(X(g), Y(curve)), "f-key"))


def likelihood():
    k, n = 7, 10
    p = np.linspace(0.12, 0.985, 110)
    ll = k * np.log(p) + (n - k) * np.log1p(-p)
    X, Y = scale(0.1, 1, 20, 460), scale(-15.2, -5.2, 285, 15)
    peak = k * np.log(0.7) + 3 * np.log(0.3)
    save("maximum-likelihood-estimation",
         "Seven heads in ten tosses: the log-likelihood is highest at 0.7.",
         line([(X(0.7), 290), (X(0.7), Y(peak))]),
         line(zip(X(p), Y(ll)), "f-key"), dots([(X(0.7), Y(peak))], "f-key-dot", 8))


def entropy():
    p = np.linspace(0, 1, 91)
    q = p[1:-1]
    e = np.r_[0, -(q * np.log(q) + (1 - q) * np.log(1 - q)), 0]
    X, Y = scale(0, 1, 30, 450), scale(0, 0.72, 282, 18)
    save("entropy-cross-entropy-and-kl-divergence",
         "Entropy of a coin as its bias changes. The thin curve is Gini impurity.",
         line([(10, 282), (470, 282)]),
         line(zip(X(p), Y(2 * p * (1 - p)))), line(zip(X(p), Y(e)), "f-key"))


def roadmap():
    X, Y = scale(0, 8, 20, 460), scale(0, 7, 276, 24)
    steps = [p for i in range(8) for p in ((X(i), Y(i)), (X(i + 1), Y(i)))]
    save("where-to-start-with-ai", "Eight chapters, from basic math up to agents.",
         line(steps), dots([(X(i + 0.5), Y(i) ) for i in range(7)], r=6), dots([(X(7.5), Y(7))], "f-key-dot", 12))


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for draw in (roadmap, linear_regression, overfitting, many_features, gradient_descent, sgd, cross_validation, vectors,
                 matrices, eigenvectors, derivatives, statistics, bayes, distributions, likelihood, entropy):
        draw()
    (OUT / "captions.json").write_text(json.dumps(captions, ensure_ascii=False, indent=2) + "\n")
