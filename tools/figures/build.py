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


def steps(xs, ys):
    """Đường bậc thang: đổi mức ở giữa hai điểm liền nhau."""
    pts = [(xs[0], ys[0])]
    for i in np.flatnonzero(np.diff(ys)):
        mid = (xs[i] + xs[i + 1]) / 2
        pts += [(mid, ys[i]), (mid, ys[i + 1])]
    return pts + [(xs[-1], ys[-1])]


def regularization():
    from sklearn.linear_model import lasso_path
    x, y = houses()
    Z = np.vander((x - 75) / 45, 16, increasing=True)[:, 1:]
    Z = (Z - Z.mean(axis=0)) / Z.std(axis=0)
    alphas, coefs, _ = lasso_path(Z, y - y.mean(), alphas=np.logspace(-2.75, 0.1, 90), max_iter=200_000)
    X, Y = scale(-2.75, 0.1, 20, 460), scale(-0.42, 1.02, 285, 15)
    path = lambda j: list(zip(X(np.log10(alphas)), Y(coefs[j])))
    save("regularization-ridge-lasso-elastic-net",
         "Lasso coefficients as the penalty grows. The thick line is area, the last one to reach zero.",
         *[line(path(j)) for j in (1, 2, 3, 5, 7)], line(path(0), "f-key"))


def logistic():
    rng = np.random.default_rng(seed=42)
    area, age = rng.uniform(30, 120, size=200), rng.integers(0, 31, size=200)
    y = (0.05 * area - 0.03 * age + 0.4 + rng.normal(0, 0.35, size=200) > 4).astype(int)
    grid = np.linspace(30, 120, 120)
    p = 1 / (1 + np.exp(-(0.213 * grid - 0.152 * 15 - 14.53)))  # trọng số trong bài, nhà 15 tuổi
    X, Y = scale(30, 120, 20, 460), scale(0, 1, 268, 32)
    save("logistic-regression",
         "Two hundred houses, over budget at the top and within budget at the bottom, and the probability in between.",
         dots(zip(X(area), Y(y)), r=4), line(zip(X(grid), Y(p)), "f-key"))


def cross_entropy():
    given = np.array([0.9, 0.8, 0.6, 0.3, 0.95])
    p = np.linspace(0.045, 1, 110)
    X, Y = scale(0, 1, 20, 460), scale(0, 3.1, 282, 14)
    save("cross-entropy-loss",
         "The loss for one house against the probability given to its true label. The dots are the five houses in the post.",
         line([(10, 282), (470, 282)]), line(zip(X(p), Y(-np.log(p))), "f-key"),
         dots(zip(X(given), Y(-np.log(given))), "f-key-dot", 8))


def softmax():
    from sklearn.datasets import load_digits
    digits = load_digits()
    order = np.random.default_rng(seed=0).permutation(len(digits.target))
    image = next(digits.images[i] for i in order[1400:] if digits.target[i] == 3) / 16
    parts = [dots([(83 + 45 * c, 18 + 38 * r) for r in range(8) for c in range(8)], "f-dot", 1.5)]
    for low, high, cls, r in ((0.1, 0.45, "f-dot", 6), (0.45, 0.8, "f-dot", 11), (0.8, 1.01, "f-key-dot", 16)):
        pts = [(83 + 45 * c, 18 + 38 * r_) for r_ in range(8) for c in range(8) if low <= image[r_, c] < high]
        parts.append(dots(pts, cls, r))
    save("softmax-regression", "A handwritten 3 from the test set, as the 64 numbers the model sees.", *parts)


def classification_metrics():
    # Đường ROC trong bài: (tỉ lệ báo nhầm, recall).
    fpr = [0, .01, .02, .03, .05, .075, .1, .15, .2, .25, .3, .4, .5, .6, .7, .8, .9, 1]
    tpr = [0, .298, .388, .453, .536, .619, .687, .778, .836, .889, .920, .964, .982, .990, .997, .999, .999, 1]
    X, Y = scale(0, 1, 100, 380), scale(0, 1, 288, 12)
    save("classification-metrics",
         "The ROC curve in the post. The dot is where a threshold of 0.5 lands.",
         line(list(zip(X(fpr), Y(tpr))) + [(X(1), Y(0)), (X(0), Y(0))], "f-area", True),
         line([(X(0), Y(0)), (X(1), Y(1))]), line(zip(X(fpr), Y(tpr)), "f-key"),
         dots([(X(528 / 7607), Y(1449 / 2393))], "f-key-dot", 9))


def neighbors():
    from sklearn.datasets import fetch_california_housing
    X_all = fetch_california_housing(return_X_y=True)[0]
    spot, blocks = np.array([-120.9, 37.65]), X_all[:, [7, 6]]
    d = np.linalg.norm(blocks - spot, axis=1)
    near = np.argsort(d)
    around, k = blocks[near[:160]], blocks[near[:10]]
    radius = d[near[9]]
    s = 118 / radius
    at = lambda q: [(240 + (a - spot[0]) * s, 150 - (b - spot[1]) * s) for a, b in q]
    inside = [p for p in at(around) if 6 < p[0] < 474 and 6 < p[1] < 294]
    t = np.linspace(0, 2 * np.pi, 73)
    save("k-nearest-neighbors",
         "One spot on the California map, and the ten blocks whose values get averaged.",
         line(zip(240 + 124 * np.cos(t), 150 + 124 * np.sin(t)), "f-area", True),
         dots(inside, r=4), dots(at(k), "f-key-dot", 7), line([(230, 150), (250, 150)], "f-key"),
         line([(240, 140), (240, 160)], "f-key"))


def naive_bayes():
    # log tỉ số tần suất của từng từ trong hai tin nhắn ở bài.
    spam = [2.29, 3.90, 0.43, 1.55, 0.61, 0.13, 5.35, 0.47, 4.61, 4.57, 5.14]
    ham = [-2.75, 1.55, -2.13, -1.99, -0.86, -0.47, -2.74]
    X = scale(-3.1, 5.6, 20, 460)
    rows = [(i, v, "f-key") for i, v in enumerate(spam)] + [(i + 11.6, v, "f-line") for i, v in enumerate(ham)]
    save("naive-bayes",
         "Two messages, word by word. Bars to the right lean spam, bars to the left lean normal.",
         line([(X(0), 6), (X(0), 294)]),
         *[line([(X(0), 14 + 15.4 * i), (X(v), 14 + 15.4 * i)], cls) for i, v, cls in rows])


def decision_tree():
    from sklearn.tree import DecisionTreeRegressor
    x, y = houses()
    tree = DecisionTreeRegressor(max_depth=2).fit(x[:, None], y)
    g = np.linspace(28, 122, 1200)
    X, Y = scale(28, 122, 14, 466), scale(1.4, 6.9, 284, 16)
    cuts = [t for t, f in zip(tree.tree_.threshold, tree.tree_.feature) if f >= 0]
    save("decision-trees",
         "A tree of depth two on twenty houses: three questions about area, four prices.",
         *[line([(X(c), 6), (X(c), 294)]) for c in cuts],
         line(steps(X(g), Y(tree.predict(g[:, None]))), "f-key"), dots(zip(X(x), Y(y))))


def bagging():
    from sklearn.tree import DecisionTreeRegressor
    x, y = houses()
    g = np.linspace(x.min(), x.max(), 500)
    rng = np.random.default_rng(seed=3)
    fits = []
    for b in range(100):
        i = rng.integers(0, 20, size=20)
        fits.append(DecisionTreeRegressor(random_state=b).fit(x[i, None], y[i]).predict(g[:, None]))
    X, Y = scale(x.min(), x.max(), 14, 466), scale(1.6, 6.5, 284, 16)
    save("bagging",
         "Six trees grown on resampled versions of the same twenty houses, and the average of a hundred.",
         *[line(steps(X(g), Y(f))) for f in fits[:6]],
         line(list(zip(X(g), Y(np.mean(fits, axis=0))))[::6], "f-key"))


def random_forest():
    # Trong 200 cây chỉ được nhìn 3 cột mỗi nhánh, 79 cây hỏi thu nhập trước tiên.
    order = np.random.default_rng(seed=0).permutation(200)
    pts = [(24 + (i % 20) * 22.7, 20 + (i // 20) * 28.9) for i in order]
    save("random-forests",
         "Two hundred trees. The large dots are the 79 that still ask about income first when each branch sees three columns.",
         dots(pts[79:], "f-dot", 3.5), dots(pts[:79], "f-key-dot", 8))


def adaboost():
    from sklearn.datasets import make_moons
    from sklearn.tree import DecisionTreeClassifier
    X_, y = make_moons(n_samples=300, noise=0.2, random_state=0)
    y, w, stumps = 2 * y - 1, np.full(300, 1 / 300), []
    for _ in range(50):
        stump = DecisionTreeClassifier(max_depth=1, random_state=0).fit(X_, y, sample_weight=w)
        h = stump.predict(X_)
        a = 0.5 * np.log((1 - w[h != y].sum()) / w[h != y].sum())
        w = w * np.exp(-a * y * h)
        w /= w.sum()
        stumps.append((a, stump))
    X, Y = scale(-1.6, 2.6, 14, 466), scale(-1.05, 1.6, 290, 10)
    at = np.column_stack([X(X_[:, 0]), Y(X_[:, 1])])
    heavy = w * 300
    save("adaboost",
         "Three hundred points after fifty rounds of AdaBoost. The bigger the dot, the more often it was misread.",
         dots(at[heavy < 0.5], r=2.5), dots(at[(heavy >= 0.5) & (heavy < 3)], r=5),
         dots(at[heavy >= 3], "f-key-dot", 10))


def gradient_boosting():
    from sklearn.tree import DecisionTreeRegressor
    x, y = houses()
    g = np.linspace(28, 122, 1200)
    F, G = np.full(20, y.mean()), np.full(1200, y.mean())
    for _ in range(3):
        stump = DecisionTreeRegressor(max_depth=1).fit(x[:, None], y - F)
        F, G = F + stump.predict(x[:, None]), G + stump.predict(g[:, None])
    X, Y = scale(28, 122, 14, 466), scale(1.4, 6.9, 284, 16)
    save("gradient-boosting",
         "Twenty houses after three small trees. The thin segments are what the fourth one has to learn.",
         *[line([(X(a), Y(v)), (X(a), Y(f))]) for a, v, f in zip(x, y, F)],
         line(steps(X(g), Y(G)), "f-key"), dots(zip(X(x), Y(y))))


def xgboost():
    # Lá có ba người nhãn 0: G = 1,5 và H = 0,75. Đường đậm có thêm mức phạt λ = 1.
    w = np.linspace(-3.3, 1.5, 120)
    base = 3 * np.log(2)
    loss = lambda lam, v: base + 1.5 * v + 0.5 * (0.75 + lam) * v ** 2
    X, Y = scale(-3.3, 1.5, 14, 466), scale(0.3, 5, 288, 12)
    best = -1.5 / 1.75
    save("xgboost",
         "The loss of one leaf as its value changes. With a penalty, the best value moves closer to zero.",
         line([(X(0), 4), (X(0), 296)]), line(zip(X(w), Y(loss(0, w)))),
         line([p for p in zip(X(w), Y(loss(1, w))) if p[1] > -10], "f-key"),
         dots([(X(best), Y(loss(1, best)))], "f-key-dot", 9))


def lightgbm():
    at = {"r": (292, 26), "a": (392, 78), "b": (212, 78), "c": (128, 130), "d": (300, 130), "e": (68, 182),
          "f": (182, 182), "m": (262, 182), "n": (344, 182), "g": (126, 234), "h": (238, 234), "i": (186, 284), "k": (296, 284)}
    edges = ["ra", "rb", "bc", "bd", "ce", "cf", "dm", "dn", "fg", "fh", "hi", "hk"]
    deep = ["rb", "bc", "cf", "fh", "hk"]
    save("lightgbm-and-catboost",
         "A tree grown one leaf at a time. It goes deep where there is still something to learn.",
         *[line([at[e[0]], at[e[1]]], "f-key" if e in deep else "f-line") for e in edges],
         dots([at[k] for k in "aegimnk"], "f-key-dot", 9), dots([at[k] for k in "rbcdfh"], r=6))


def shap():
    # Điểm nền và đóng góp của từng cột cho người đầu tiên trong tập test ở bài.
    level, parts = -1.20, []
    X = scale(-1.35, 2.1, 20, 460)
    for i, v in enumerate([1.27, 0.92, 0.54, 0.43, -0.18, -0.09]):
        y, a, b = 16 + 45 * i, X(level), X(level + v)
        box = [(a, y), (b, y), (b, y + 32), (a, y + 32)]
        parts += [line(box, "f-area", True), line(box, "f-key" if v > 0 else "f-line", True)]
        level += v
        if i < 5:
            parts.append(line([(b, y + 32), (b, y + 45)]))
    save("shap", "How one prediction adds up, column by column. The last two bars pull it back down.",
         line([(X(0), 4), (X(0), 296)]), *parts)


def k_means():
    # Cùng 300 điểm như trong bài, một lần chạy về được kết quả tốt nhất.
    rng = np.random.default_rng(seed=0)
    middles = np.array([[2, 2], [4.2, 2.4], [3, 4.6], [8.6, 5.2], [8.2, 2]])
    data = np.concatenate([rng.normal(m, 0.5, size=(60, 2)) for m in middles])
    centers = np.array([[3.4, 0.9], [5.6, 3.6], [1.4, 5.9], [6.6, 5.9], [6.7, 0.9]])
    path = [centers]
    for _ in range(20):
        group = np.sum((data[:, None] - centers) ** 2, axis=2).argmin(axis=1)
        centers = np.array([data[group == j].mean(axis=0) for j in range(5)])
        path.append(centers)
    path = np.array(path)
    X, Y = scale(0.7, 9.9, 16, 464), scale(0.4, 6.5, 288, 12)
    save("k-means-clustering", "Five centers walk to the middle of their groups and stop there.",
         dots(zip(X(data[:, 0]), Y(data[:, 1])), r=3.5),
         *[line(zip(X(path[:, j, 0]), Y(path[:, j, 1])), "f-key") for j in range(5)],
         dots(zip(X(centers[:, 0]), Y(centers[:, 1])), "f-key-dot", 10))


def pca():
    from sklearn.datasets import load_digits

    digits = load_digits()
    centered = digits.data - digits.data.mean(axis=0)
    flat = centered @ np.linalg.svd(centered, full_matrices=False)[2][:2].T
    pick = np.random.default_rng(seed=1).permutation(len(flat))[:520]
    zero = digits.target[pick] == 0
    X, Y = scale(-31, 32, 14, 466), scale(-29, 29, 290, 10)
    at = np.column_stack([X(flat[pick, 0]), Y(flat[pick, 1])])
    save("principal-component-analysis",
         "Handwritten digits, 64 pixels each, on their two widest directions. The highlighted dots are zeros.",
         dots(at[~zero], r=3.5), dots(at[zero], "f-key-dot", 5.5))


def mixture():
    # Ba cụm kéo dài trong bài; mỗi elip cách tâm hai độ lệch chuẩn.
    rng = np.random.default_rng(seed=0)
    truth = np.repeat([0, 1, 2], 200)
    flat = np.column_stack([rng.normal(2.5 * truth, 0.5), rng.normal(0, 2, size=600)])
    turn = np.deg2rad(62)
    tilted = flat @ np.array([[np.cos(turn), np.sin(turn)], [-np.sin(turn), np.cos(turn)]])
    X, Y = scale(-6.4, 8.6, 10, 470), scale(-2.6, 7.2, 292, 8)
    t = np.linspace(0, 2 * np.pi, 49)
    rings = []
    for j in range(3):
        cloud = tilted[truth == j]
        size, axes = np.linalg.eigh(np.cov(cloud.T))
        ring = cloud.mean(axis=0) + 2 * (np.sqrt(size) * np.column_stack([np.cos(t), np.sin(t)])) @ axes.T
        rings.append(line(zip(X(ring[:, 0]), Y(ring[:, 1])), "f-key", True))
    show = tilted[::2]
    save("gaussian-mixture-models", "Three long clusters, each with its own tilted normal distribution.",
         dots(zip(X(show[:, 0]), Y(show[:, 1])), r=3.5), *rings)


def tabular_project():
    # Tỉ lệ đồng ý theo tháng trong bài, tháng 1/2008 là 1. Vùng tô là năm 2009, năm dùng để so mô hình.
    month = [5, 6, 7, 8, 11, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 27, 28, 29, 30, 31, 32, 33, 34, 35]
    rate = [3.1, 4.3, 6.1, 5.2, 5.3, 44.7, 18.0, 9.0, 36.9, 37.1, 34.3, 39.7, 40.3, 47.1, 51.2,
            56.8, 55.7, 57.5, 46.7, 56.6, 51.5, 49.5, 45.6, 45.3]
    X, Y = scale(5, 35, 18, 462), scale(0, 60, 284, 18)
    at = list(zip(X(month), Y(rate)))
    save("end-to-end-tabular-project",
         "The share of bank customers who said yes, month by month. The shaded year is where the models are compared.",
         line([(X(12.5), 4), (X(24.5), 4), (X(24.5), 284), (X(12.5), 284)], "f-area", True),
         line([(4, 284), (476, 284)]), line(at, "f-key"), dots(at))


def ring(x, y, r, cls="f-line", n=33):
    t = np.linspace(0, 2 * np.pi, n)[:-1]
    return line(zip(x + r * np.cos(t), y + r * np.sin(t)), cls, True)


def block(x, y, w, h, cls="f-line"):
    return line([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], cls, True)


def curve(a, b, lift, cls):
    """Cung cong từ a tới b, đỉnh cách đường thẳng nối hai đầu một đoạn lift."""
    a, b, t = np.array(a, float), np.array(b, float), np.linspace(0, 1, 25)[:, None]
    return line(a + (b - a) * t + np.array([0, -lift]) * 4 * t * (1 - t), cls)


def first_network():
    from sklearn.datasets import make_moons
    from sklearn.neural_network import MLPClassifier

    x, y = make_moons(400, noise=0.2, random_state=0)
    net = MLPClassifier((8,), "tanh", solver="lbfgs", max_iter=2000, random_state=3).fit(x, y)
    across, up = np.linspace(-1.7, 2.7, 160), np.linspace(-1.3, 1.8, 400)
    score = net.predict_proba(np.array([(a, b) for a in across for b in up]))[:, 1].reshape(160, 400)
    X, Y = scale(-1.7, 2.7, 10, 470), scale(-1.3, 1.8, 290, 10)
    # Ở mỗi cột, tìm chỗ điểm số cắt mức 0,5 lần cuối khi đi từ dưới lên.
    edge = [(X(a), Y(up[np.flatnonzero(np.diff(row > 0.5))[-1]])) for a, row in zip(across, score)
            if np.any(np.diff(row > 0.5))]
    show = slice(0, 170)
    save("first-neural-network", "Two crescents that no straight line can separate, and the border a tiny network draws.",
         dots([(X(a), Y(b)) for (a, b), k in zip(x[show], y[show]) if k == 0], r=4),
         *[ring(X(a), Y(b), 4.5, n=11) for (a, b), k in zip(x[show], y[show]) if k == 1], line(edge, "f-key"))


def backprop():
    left, mid, right = [(60, y) for y in (70, 150, 230)], [(210, y) for y in (90, 210)], [(340, 150)]
    ends = [(a, b) for a in left for b in mid] + [(a, b) for a in mid for b in right] + [((340, 150), (440, 150))]
    back = [((440, 150), (340, 150)), ((340, 150), (210, 90)), ((210, 90), (60, 150))]
    toward = lambda a, b, r: tuple(np.array(a) + r * (np.array(b) - a) / np.linalg.norm(np.array(b, float) - a))
    save("backpropagation", "The error travels back through the network, one step of the chain rule at a time.",
         *[line([toward(a, b, 17), toward(b, a, 17)]) for a, b in ends],
         *[arrow(toward(a, b, 20), toward(b, a, 20), "f-key") for a, b in back],
         *[ring(*p, 17) for p in left + mid + right], dots([(440, 150)], "f-key-dot", 12))


def training_loop():
    angle = np.deg2rad(-90 + 90 * np.arange(4))
    at = np.column_stack([240 + 170 * np.cos(angle), 156 + 118 * np.sin(angle)])
    arcs = []
    for a in angle:
        t = np.linspace(a + 0.24, a + np.deg2rad(90) - 0.24, 20)
        arc = np.column_stack([240 + 170 * np.cos(t), 156 + 118 * np.sin(t)])
        arcs += [line(arc[:-1], "f-key"), arrow(arc[-3], arc[-1], "f-key")]
    save("pytorch-training-loop", "The four lines of a training loop, repeated for every mini-batch.",
         *arcs, *[ring(*p, 20) for p in at], dots(at, r=6))


def momentum():
    # Cùng một thung lũng dẹt, 24 bước: SGD zigzag, momentum gom lại thành một hướng.
    bend = np.array([0.06, 1.0])
    start, lr = np.array([-9.0, 2.1]), 1.86
    plain, heavy, p, q, v = [start], [start], start, start, np.zeros(2)
    for _ in range(24):
        p = p - lr * bend * p
        v = 0.7 * v + bend * q
        q = q - 0.45 * v
        plain.append(p), heavy.append(q)
    X, Y = scale(-9.6, 8.7, 12, 468), scale(-2.8, 2.8, 286, 14)
    t = np.linspace(0, 2 * np.pi, 61)
    bowls = [line(zip(X(c / np.sqrt(0.06) * np.cos(t) * 0.8), Y(c * np.sin(t))), close=True) for c in (0.5, 1.1, 1.8, 2.6)]
    save("momentum-and-adam", "Plain SGD bounces between the walls of a valley. Momentum cancels the bouncing.",
         *bowls, line([(X(a), Y(b)) for a, b in plain]), dots([(X(a), Y(b)) for a, b in plain], r=3.5),
         line([(X(a), Y(b)) for a, b in heavy], "f-key"), dots([(X(0), Y(0))], "f-key-dot", 9))


def adaptive_steps():
    # Gradient nhỏ đi 100 lần ở bước 100: AdaGrad chậm luôn, RMSProp hồi lại. Trục dọc theo log.
    grads = np.where(np.arange(400) < 100, 100.0, 1.0)
    total, mean, kept, faded = 0.0, 0.0, [], []
    for g in grads:
        total, mean = total + g**2, 0.9 * mean + 0.1 * g**2
        kept.append(np.log10(0.1 * g / np.sqrt(total)))
        faded.append(np.log10(0.1 * g / np.sqrt(mean)))
    X, Y = scale(0, 399, 20, 460), scale(-4.2, -0.4, 280, 24)
    at = np.arange(400)
    save("adagrad-rmsprop-adam", "The gradient suddenly gets smaller. AdaGrad stays slow, RMSProp picks up speed again.",
         line([(X(100), 14), (X(100), 286)]), line(zip(X(at), Y(kept))), line(zip(X(at), Y(faded)), "f-key"),
         dots([(X(399), Y(kept[-1]))], r=6), dots([(X(399), Y(faded[-1]))], "f-key-dot", 9))


def schedules():
    # Cùng một dãy nhiễu: lr giữ nguyên thì nhảy mãi quanh đích, lr giảm dần thì đứng lại.
    noise = np.random.default_rng(seed=3).normal(size=70)
    paths = []
    for decay in (False, True):
        w, path = 6.0, [6.0]
        for t, n in enumerate(noise):
            w -= 0.45 * ((1 - t / 70) if decay else 1) * (w + n)
            path.append(w)
        paths.append(path)
    X, Y = scale(0, 70, 16, 464), scale(-2.4, 6.2, 286, 18)
    at = X(np.arange(71))
    save("learning-rate-schedules", "A constant learning rate keeps jumping around the goal. A decaying one settles down.",
         line([(12, Y(0)), (468, Y(0))]), line(zip(at, Y(paths[0]))), line(zip(at, Y(paths[1])), "f-key"),
         dots([(at[-1], Y(paths[1][-1]))], "f-key-dot", 9))


def vanishing():
    # Độ lớn gradient ở từng lớp của một mạng tanh 10 lớp, hai cách khởi tạo.
    rng = np.random.default_rng(seed=0)
    width, depth = 100, 10
    sizes = {}
    for std in (0.05, 1 / np.sqrt(width)):
        W = [rng.normal(0, std, size=(width, width)) for _ in range(depth)]
        h, kept = rng.normal(size=(200, width)), []
        for w in W:
            h = np.tanh(h @ w)
            kept.append(h)
        g, size = rng.normal(size=(200, width)), []
        for w, h in zip(W[::-1], kept[::-1]):
            size.append(g.std())
            g = (g * (1 - h**2)) @ w.T
        sizes[std] = np.log10(size[::-1])
    X, Y = scale(1, depth, 28, 452), scale(-3.2, 0.4, 280, 24)
    small, good = sizes.values()
    save("vanishing-gradients-and-initialization",
         "The gradient on its way from the last layer back to the first. A better start keeps it alive.",
         *[line([(X(i), 12), (X(i), 288)]) for i in range(1, depth + 1)],
         dots(zip(X(np.arange(1, 11)), Y(small)), r=6), line(zip(X(np.arange(1, 11)), Y(good)), "f-key"),
         dots(zip(X(np.arange(1, 11)), Y(good)), "f-key-dot", 7))


def batch_normalization():
    # Năm nơ-ron, mười hai ảnh. Trước: mỗi nơ-ron một chỗ, một độ trải. Sau: cùng một thước đo.
    rng = np.random.default_rng(3)
    z = rng.normal(0, 1, (5, 12))
    z = (z - z.mean(1, keepdims=True)) / z.std(1, keepdims=True)
    parts = []
    for left, mids, spreads, cls in ((26, (84, 196, 128, 226, 70), (30, 12, 44, 22, 9), "f-dot"), (276, [150] * 5, [30] * 5, "f-key-dot")):
        for k, (mid, spread) in enumerate(zip(mids, spreads)):
            x = left + 20 + 36 * k
            parts += [line([(x, 24), (x, 276)]), dots([(x, mid + spread * v) for v in z[k]], cls, 6)]
    save("batch-and-layer-normalization", "Five units before and after batch norm: every one ends up centered, with the same spread.",
         *parts, arrow((226, 150), (270, 150), "f-key"))


def normalization_axes():
    # Bốn bảng ảnh × kênh: phần tô là những số cùng góp vào một trung bình.
    side, parts = 30, []
    chosen = [(1, 0, 1, 4), (0, 1, 6, 1), (0, 1, 3, 1), (1, 1, 1, 1)]
    for k, (cx, cy, w, h) in enumerate(chosen):
        left, top = 28 + 244 * (k % 2), 18 + 144 * (k // 2)
        parts.append(block(left + cx * side, top + cy * side, w * side, h * side, "f-area"))
        parts += [line([(left + i * side, top), (left + i * side, top + 4 * side)]) for i in range(7)]
        parts += [line([(left, top + i * side), (left + 6 * side, top + i * side)]) for i in range(5)]
        parts.append(block(left + cx * side, top + cy * side, w * side, h * side, "f-key"))
    save("layernorm-instancenorm-groupnorm", "Images down, channels across. Each method averages over a different part of the table.", *parts)


def dropout():
    columns = [[(60, y) for y in (60, 120, 180, 240)], [(240, y) for y in (30, 90, 150, 210, 270)], [(420, y) for y in (110, 190)]]
    gone = {(60, 180), (240, 90), (240, 210)}
    live = [[p for p in c if p not in gone] for c in columns]
    links = [line([a, b]) for left, right in zip(live, live[1:]) for a in left for b in right]
    cross = [line([(x - 9 * s, y - 9), (x + 9 * s, y + 9)]) for x, y in gone for s in (1, -1)]
    save("dropout-and-weight-decay", "For one training step, three neurons are switched off and the rest have to manage.",
         *links, *cross, dots([p for c in live for p in c], "f-key-dot", 11))


def convolution():
    from sklearn.datasets import load_digits

    image = load_digits().images[0] / 16
    side, left, top = 32, 20, 22
    pixels = [block(left + side * j + side * (1 - v) / 2, top + side * i + side * (1 - v) / 2, side * v, side * v, "f-area")
              for i, row in enumerate(image) for j, v in enumerate(row) if v > 0.1]
    window = block(left + 3 * side, top + 2 * side, 3 * side, 3 * side, "f-key")
    small, x0, y0 = 22, 330, 84
    grid = [line([(x0 + small * i, y0), (x0 + small * i, y0 + 6 * small)]) for i in range(7)]
    grid += [line([(x0, y0 + small * i), (x0 + 6 * small, y0 + small * i)]) for i in range(7)]
    cell = (x0 + 3 * small, y0 + 2 * small)
    save("convolution", "One 3 × 3 window slides over the image and writes one number at each stop.",
         *pixels, block(left, top, 8 * side, 8 * side), *grid,
         line([(left + 6 * side, top + 2 * side), cell]), line([(left + 6 * side, top + 5 * side), (cell[0], cell[1] + small)]),
         window, block(*cell, small, small, "f-key"))


def cnn():
    stages = [(20, 190, 2), (150, 130, 4), (280, 84, 6)]
    parts = []
    for x, size, count in stages:
        for i in range(count):
            parts.append(block(x + 13 * i, 150 - size / 2 + 6 * i - 3 * count, size * 0.62, size, "f-line" if i < count - 1 else "f-key"))
    save("convolutional-neural-networks", "The maps get smaller and more numerous, then a last layer reads out the class.",
         *parts, *[line([(400, 100 + 14 * i), (448, 150)]) for i in range(8)], dots([(400, 100 + 14 * i) for i in range(8)], r=4),
         dots([(448, 150)], "f-key-dot", 12))


def residual():
    xs = [30, 170, 310]
    parts = []
    for x in xs:
        parts += [block(x + 28, 150, 62, 62), line([(x, 181), (x + 28, 181)]), line([(x + 90, 181), (x + 116, 181)]),
                  curve((x + 4, 181), (x + 126, 181), 100, "f-key"), ring(x + 128, 181, 12, "f-key")]
    save("residual-connections", "Every block has a way around it, so the signal can always get through.",
         *parts, arrow((450, 181), (476, 181), "f-line"))


def transfer():
    # Tỉ lệ đúng trong bài theo số ảnh mỗi loại: đặc trưng ResNet và chỉ nhìn màu.
    count, borrowed, color = [5, 10, 20, 50, 100], [71.0, 79.0, 84.6, 87.8, 90.9], [45.6, 51.9, 57.9, 60.5, 63.4]
    X, Y = scale(np.log(5), np.log(100), 30, 450), scale(40, 95, 282, 16)
    at = lambda v: list(zip(X(np.log(count)), Y(v)))
    save("transfer-learning", "Accuracy from 5 to 100 images per class. The upper curve starts from a network that has already seen a million photos.",
         *[line([(6, Y(v)), (474, Y(v))]) for v in (40, 60, 80)], line(at(color)), dots(at(color), r=6),
         line(at(borrowed), "f-key"), dots(at(borrowed), "f-key-dot", 8))


def soft_targets():
    # Một chiếc áo sơ mi trong bài: nhãn thật, rồi xác suất của teacher ở T = 1 và T = 4.
    sure = [0.0057, 0, 0.0129, 0.0011, 0.411, 0, 0.5642, 0, 0.0038, 0.0011]
    soft = [0.0879, 0.0246, 0.1079, 0.0583, 0.2564, 0.0257, 0.2775, 0.0237, 0.0798, 0.0582]
    parts = []
    for base, top, values in ((92, 72, [0] * 6 + [1] + [0] * 3), (184, 72, sure), (276, 72 * 2, soft)):
        parts.append(line([(24, base), (456, base)]))
        for i, v in enumerate(values):
            if v > 0.004:
                parts.append(block(34 + 42 * i, base - top * v, 30, top * v, "f-area"))
                parts.append(block(34 + 42 * i, base - top * v, 30, top * v, "f-key" if i == 6 else "f-line"))
    save("knowledge-distillation", "One shirt, three answers: its label, the teacher’s guess, and the same guess at a higher temperature.", *parts)


def tokenization():
    # Sáu lần gộp của một từ tám chữ, từ dưới lên.
    leaves = {i: (32 + 59.4 * i, 262) for i in range(8)}
    merges = [(1, 2, 8), (6, 7, 9), (4, 5, 10), (0, 8, 11), (10, 9, 12), (3, 12, 13), (11, 13, 14)]
    at, parts = dict(leaves), []
    for step, (a, b, c) in enumerate(merges):
        y = 262 - 34 * (step + 1)
        cls = "f-key" if step >= 5 else "f-line"
        parts.append(line([at[a], (at[a][0], y), (at[b][0], y), at[b]], cls))
        at[c] = ((at[a][0] + at[b][0]) / 2, y)
    save("tokenization-and-bpe", "Eight letters, merged two pieces at a time until they are a single token.",
         *parts, line([at[14], (at[14][0], 8)], "f-key"), dots(leaves.values(), r=8))


def word_vectors():
    rng = np.random.default_rng(seed=4)
    cloud = rng.uniform([15, 15], [465, 285], size=(70, 2))
    pairs = [((120, 226), (208, 96)), ((206, 252), (296, 120)), ((292, 270), (380, 142))]
    near = np.array([p for pair in pairs for p in pair], float)
    cloud = cloud[np.min(np.linalg.norm(cloud[:, None] - near, axis=2), axis=1) > 30]
    save("word-embeddings", "From each country to its capital, the arrow is nearly the same.",
         dots(cloud, r=3.5), *[arrow(np.array(a) + (6, -9), np.array(b) + (-6, 9), "f-key") for a, b in pairs],
         dots([a for a, _ in pairs], r=8), dots([b for _, b in pairs], "f-key-dot", 9))


def language_model():
    # Perplexity trong bài khi đếm với 0 đến 7 ký tự ngữ cảnh, và của mạng nhìn 12 ký tự.
    counts = [36.1, 8.9, 6.6, 7.8, 13.1, 25.0, 44.2, 65.3]
    X, Y = scale(0, 7, 26, 454), scale(0, 68, 288, 14)
    at = list(zip(X(range(8)), Y(counts)))
    save("neural-language-models", "Counting gets worse once the context is too long. The flat line is a small network that sees 12 characters.",
         line([(6, 288), (474, 288)]), line(at), dots(at, r=7), line([(6, Y(5.63)), (474, Y(5.63))], "f-key"))


def recurrent():
    xs = [40 + 80 * i for i in range(6)]
    left = [19, 13.5, 9.5, 6.5, 4, 2.2]
    save("recurrent-neural-networks", "One memory handed from step to step. What is left of the first word shrinks on the way.",
         *[arrow((a + 27, 130), (b - 27, 130), "f-line") for a, b in zip(xs, xs[1:])],
         *[ring(x, 130, 24) for x in xs], *[line([(x, 232), (x, 156)]) for x in xs], dots([(x, 240) for x in xs], r=8),
         *[dots([(x, 130)], "f-key-dot", r) for x, r in zip(xs, left)])


def gates():
    # Đường trí nhớ dài chạy thẳng, ba cổng đóng mở trên đó: mở hết, mở nửa, đóng.
    y, xs, parts = 96, [110, 240, 370], []
    for x, opened in zip(xs, (1.0, 0.5, 0.15)):
        parts += [block(x - 30, 176, 60, 60), block(x - 30, 236 - 60 * opened, 60, 60 * opened, "f-area"), line([(x, 176), (x, y + 24)]), ring(x, y, 20, "f-key")]
    ends = [20] + [v for x in xs for v in (x - 20, x + 20)] + [430]
    save("lstm-and-gru", "A memory line that runs straight through, with gates that decide how much stays.",
         *[line([(a, y), (b, y)], "f-key") for a, b in zip(ends[::2], ends[1::2])], arrow((430, y), (464, y), "f-key"),
         line([(20, 276), (464, 276)]), *[line([(x, 276), (x, 236)]) for x in xs], *parts)


def seq2seq():
    # Mỗi chữ viết ra (hàng trên) nhìn lại câu gốc (hàng dưới), nhiều nhất vào chữ cùng chỗ.
    xs = [44 + 65 * i for i in range(7)]
    links = [line([(xs[i], 74), (xs[j], 226)]) for i in range(7) for j in range(7) if abs(i - j) == 1]
    save("seq2seq-and-bahdanau-attention", "Every word written on top looks back at the line below, mostly at the word it came from.",
         *links, *[line([(x, 74), (x, 226)], "f-key") for x in xs], dots([(x, 240) for x in xs], r=12), dots([(x, 60) for x in xs], "f-key-dot", 12))


def attention():
    xs = [38 + 58 * i for i in range(8)]
    asks = 5
    save("attention", "Every word looks at all the others and takes most from the one it needs.",
         *[line([(xs[asks], 236), (x, 66)]) for i, x in enumerate(xs) if i != 1],
         line([(xs[asks], 236), (xs[1], 66)], "f-key"), dots([(x, 60) for x in xs], r=9),
         dots([(xs[1], 60)], "f-key-dot", 15), ring(xs[asks], 246, 13, "f-key"))


def transformer():
    parts = []
    for left in (40, 260):
        parts += [block(left + 30, 110, 96, 84), line([(left, 152), (left + 30, 152)]), line([(left + 126, 152), (left + 156, 152)]),
                  line([(left + 8, 152), (left + 8, 52), (left + 170, 52), (left + 170, 138)], "f-key"), ring(left + 170, 152, 14, "f-key"),
                  line([(left + 163, 152), (left + 177, 152)], "f-key"), line([(left + 170, 145), (left + 170, 159)], "f-key")]
    dotsets = dots([(70 + 32 + 16 * i, y) for i in range(3) for y in (136, 152, 168)], r=4)
    fan = [line([(306, a), (370, b)]) for a in (132, 152, 172) for b in (132, 152, 172)]
    save("transformer", "One block: attention mixes the words, a small network processes each one, and both only add to what was there.",
         *parts, dotsets, *fan, line([(224, 152), (260, 152)]), arrow((444, 152), (474, 152), "f-line"))


def tiny_gpt():
    # Lục bát: tiếng 6 câu trên vần với tiếng 6 câu dưới, tiếng 8 vần với tiếng 6 câu sau.
    X, Y = (lambda j: 38 + 58 * j), (lambda i: 34 + 58 * i)
    lengths = [6, 8, 6, 8, 6]
    rhyme = [((5, 0), (5, 1)), ((7, 1), (5, 2)), ((5, 2), (5, 3)), ((7, 3), (5, 4))]
    keyed = {p for pair in rhyme for p in pair}
    save("tiny-gpt", "Lines of six and eight syllables, and the rhymes that tie them together.",
         *[line([(X(a), Y(i)), (X(b), Y(j))], "f-key") for (a, i), (b, j) in rhyme],
         dots([(X(j), Y(i)) for i, n in enumerate(lengths) for j in range(n) if (j, i) not in keyed], r=8),
         dots([(X(j), Y(i)) for j, i in keyed], "f-key-dot", 12))


def experts():
    # Sáu mạng nhỏ cạnh nhau, mỗi chữ chỉ đi qua hai mạng.
    xs, used, parts = [45 + 78 * i for i in range(6)], (1, 4), []
    for i, x in enumerate(xs):
        cls = "f-key" if i in used else "f-line"
        parts += [line([(240, 262), (x, 184)], cls), line([(x, 116), (240, 38)], cls)]
        parts += [block(x - 26, 116, 52, 68, "f-area")] if i in used else []
        parts += [block(x - 26, 116, 52, 68, cls)]
    save("mixture-of-experts", "Six small networks side by side, and each character only goes through two of them.",
         *parts, dots([(240, 268), (240, 32)], "f-key-dot", 12))


def contextual():
    # Vector lớp 9 của chữ “đá” trong bài, trên hai hướng chính. Mỗi nghĩa lấy 45 câu.
    kick = """277 231 158 168 324 242 403 50 366 68 219 178 415 259 377 206 106 216 290 93 346 112 408 155 202 157 406 195
        282 211 437 222 360 216 333 194 328 68 354 176 446 240 149 191 398 275 379 209 409 259 437 206 214 186 247 150 254 217
        262 228 417 262 432 225 406 133 394 41 383 48 360 246 436 251 247 188 400 267 409 49 373 134 450 182 442 198 401 26 402 217"""
    stone = """71 115 41 123 51 122 72 160 53 205 84 99 90 177 42 154 87 197 94 143 95 140 54 169 33 167 124 195 135 185 72 128
        30 136 42 108 157 203 104 209 186 161 65 183 34 169 91 141 84 156 59 138 134 201 149 177 63 137 65 144 20 159 79 127
        58 167 75 146 59 177 78 174 119 183 102 92 71 168 94 157 63 136 137 184 100 152 105 205 60 91"""
    pairs = lambda text: np.array(text.split(), int).reshape(-1, 2)
    save("bert-and-contextual-embeddings",
         "One Vietnamese word in 90 sentences. The highlighted dots mean “to kick”, the others mean “stone”.",
         dots(pairs(stone), r=5.5), dots(pairs(kick), "f-key-dot", 5.5))


def patches():
    # Một tấm ảnh cắt thành 4 x 4 mảnh, rồi xếp các mảnh thành hàng như các chữ trong câu.
    side, gap, left, top = 38, 9, 153, 14
    parts, t = [], np.linspace(0, 2 * np.pi, 400)
    size = 4 * side
    sun = np.c_[size * (0.5 + 0.42 * np.cos(t)), size * (0.5 + 0.42 * np.sin(t))]
    for i in range(4):
        for j in range(4):
            x, y = left + j * (side + gap), top + i * (side + gap)
            cls = "f-key" if (i, j) == (3, 1) else "f-line"
            parts.append(block(x, y, side, side, cls))
            inside = (sun[:, 0] // side == j) & (sun[:, 1] // side == i)
            runs = np.split(sun[inside], np.where(np.diff(np.flatnonzero(inside)) > 1)[0] + 1)
            parts += [line(r - [j * side, i * side] + [x, y], "f-key") for r in runs if len(r) > 1]
    row = [(24 + 28.8 * k, 268) for k in range(16)]
    parts += [line([(row[0][0], 268), (row[-1][0], 268)]), line([(left + side + gap + side / 2, top + 3 * (side + gap) + side), row[13]], "f-key")]
    save("vision-transformer", "An image cut into sixteen patches, then read one after another like the words of a sentence.",
         *parts, dots([c for k, c in enumerate(row) if k != 13], r=7), dots([row[13]], "f-key-dot", 12))


def shifted_windows():
    # Lưới 12 x 12 mảnh, cửa sổ 4 x 4. Cửa sổ dịch đi hai mảnh chạm vào bốn cửa sổ cũ.
    cell, left, top = 22, 108, 18
    at = lambda i, j: (left + cell * (j + 0.5), top + cell * (i + 0.5))
    inside = [(i, j) for i in range(6, 10) for j in range(2, 6)]
    windows = [block(left + 4 * cell * j, top + 4 * cell * i, 4 * cell, 4 * cell) for i in range(3) for j in range(3)]
    save("swin-transformer", "Each patch only looks inside its window. Shifting the windows lets the next layer reach across the old borders.",
         block(left + 2 * cell, top + 6 * cell, 4 * cell, 4 * cell, "f-area"), *windows,
         dots([at(i, j) for i in range(12) for j in range(12) if (i, j) not in inside], r=3),
         dots([at(i, j) for i, j in inside], "f-key-dot", 5),
         block(left + 2 * cell, top + 6 * cell, 4 * cell, 4 * cell, "f-key"))


def search():
    # Vị trí của từng bài trên bản đồ t-SNE trong bài. Ba bài được nối là ba bài gần câu hỏi nhất.
    posts = """173 225 88 110 142 187 223 247 173 170 62 118 279 215 143 133 137 142 309 250 294 148 247 277 254 100 341 145
        181 183 220 53 231 203 309 265 155 156 397 205 173 240 384 218 270 190 130 240 293 120 325 213 244 24 390 113 321 68
        183 118 398 258 280 168 232 171 453 195 403 172 183 87 203 236 326 182 130 165 245 222 195 153 221 124 25 124 109 181
        91 125 237 114 139 169 248 53 47 105 160 258"""
    found = np.array([(101, 152), (42, 159), (62, 148)])
    ask = (74, 232)
    save("semantic-search", "Every post in the series as a dot, near the posts it resembles, and one question looking for its answer.",
         dots(np.array(posts.split(), int).reshape(-1, 2), r=6), *[line([ask, p], "f-key") for p in found],
         dots(found, "f-key-dot", 9), ring(*ask, 12, "f-key"))


def base_model():
    # Hai hình vuông có diện tích tỉ lệ với số tham số: 596 triệu và 842 nghìn.
    side = 264
    small = side * (0.842 / 596.05) ** 0.5
    x, y = 190, 18
    cuts = np.cumsum([155.6, 176.2]) / 596.05 * side + y
    save("what-a-base-model-knows", "My tiny GPT and Qwen3-0.6B, drawn to scale by parameter count.",
         block(x, y, side, side), *[line([(x, c), (x + side, c)]) for c in cuts],
         dots([(84, y + side - small / 2)], "f-key-dot", small / 2 + 1))


def next_token():
    # Xác suất tám token đứng đầu sau "Hôm qua mình đi", và chỗ cắt.
    p = np.array([.089, .078, .054, .037, .033, .027, .025, .025, .022, .019, .017, .016])
    X, Y = (lambda i: 26 + 37 * i), scale(0, .095, 0, 236)
    bar = lambda i, cls: block(X(i), 272 - Y(p[i]), 24, Y(p[i]), cls)
    save("choosing-the-next-token", "Next-token probabilities, and where top-k cuts the tail.",
         line([(14, 272), (466, 272)]), *[bar(i, "f-line") for i in range(5, 12)],
         *[bar(i, "f-key") for i in range(5)], line([(X(5) - 7, 30), (X(5) - 7, 288)], "f-key"))


def kv_cache():
    n, X, Y = 7, (lambda j: 78 + 54 * j), (lambda i: 30 + 40 * i)
    save("kv-cache", "The attention table of a growing text. Only the last row is new.",
         dots([(X(j), Y(i)) for i in range(n - 1) for j in range(i + 1)], r=9),
         dots([(X(j), Y(n - 1)) for j in range(n)], "f-key-dot", 13))


def quantized():
    x = np.linspace(0, 1, 240)
    y = 0.62 * np.sin(5.2 * x - 0.6) + 0.3 * np.sin(11 * x + 0.8)
    X, Y = scale(0, 1, 20, 460), scale(-1, 1, 276, 24)
    q = np.round(y * 3.5) / 3.5
    save("quantization", "A smooth curve, and the same curve snapped to eight levels.",
         line(zip(X(x), Y(y))), line(zip(X(x), Y(q)), "f-key"))


def lora():
    grid = [line([(200 + 35 * k, 78), (200 + 35 * k, 288)]) for k in range(1, 6)]
    save("lora-fine-tuning", "A frozen weight matrix and the two thin matrices that LoRA trains next to it.",
         block(200, 78, 210, 210), *grid, block(150, 78, 22, 210, "f-area"), block(150, 78, 22, 210, "f-key"),
         block(200, 28, 210, 22, "f-area"), block(200, 28, 210, 22, "f-key"))


def assistant():
    rows = lambda x, y, widths, cls: "".join(line([(x, y + 24 * i), (x + w, y + 24 * i)], cls) for i, w in enumerate(widths))
    save("from-base-model-to-assistant", "A question, an answer, and the token that says the answer is over.",
         block(24, 24, 270, 82), rows(50, 53, [210, 130], "f-line"),
         block(150, 134, 306, 140, "f-key"), rows(178, 166, [246, 224, 250], "f-key"),
         line([(178, 238), (290, 238)], "f-key"), dots([(314, 238)], "f-key-dot", 9))


def rewards():
    # Từ một câu sáu, tám câu tám viết thử; hai câu được thưởng.
    ends = np.linspace(26, 274, 8)
    a = (40, 150)
    path = lambda y, cls: curve(a, (430, y), 0, cls) if abs(y - 150) < 1 else line(
        [(40 + 390 * t, 150 + (y - 150) * (3 * t * t - 2 * t ** 3)) for t in np.linspace(0, 1, 40)], cls)
    good = {1, 5}
    save("reinforcement-learning-from-rewards", "Eight attempts at the same line. Two of them rhyme and get rewarded.",
         *[path(y, "f-line") for i, y in enumerate(ends) if i not in good],
         dots([(430, y) for i, y in enumerate(ends) if i not in good], r=6),
         *[path(ends[i], "f-key") for i in sorted(good)],
         dots([(430, ends[i]) for i in sorted(good)], "f-key-dot", 11), dots([a], "f-key-dot", 9))


def prompts():
    # 150 câu đọc hiểu; chấm đậm là những câu đổi đáp án khi chỉ thêm hai ví dụ vào prompt.
    changed = {3, 6, 9, 10, 13, 14, 16, 17, 18, 19, 20, 22, 26, 30, 31, 34, 36, 37, 40, 42, 43, 49, 51, 53,
               55, 56, 57, 65, 70, 75, 80, 81, 83, 85, 87, 90, 92, 93, 97, 101, 102, 103, 105, 107, 108,
               109, 110, 112, 115, 116, 117, 118, 119, 122, 126, 127, 133, 136, 143, 144}
    at = lambda i: (30 + 30 * (i % 15), 24 + 28 * (i // 15))
    save("prompting", "150 questions. The marked ones got a different answer once the prompt had two examples.",
         dots([at(i) for i in range(150) if i not in changed], r=5),
         dots([at(i) for i in sorted(changed)], "f-key-dot", 9))


def json_shape():
    def brace(x, s):
        t = np.linspace(0, 1, 30)
        top = [(x + s * 34 + s * 14, 26)] + [(x + s * (34 - 17 * min(1, 2 * k)), 26 + 40 * k) for k in t]
        mid = [(x + s * 17, 66), (x + s * 17, 118), (x + s * 13, 136), (x, 150), (x + s * 13, 164), (x + s * 17, 182), (x + s * 17, 234)]
        end = [(x + s * (17 + 17 * max(0, 2 * k - 1)), 234 + 40 * k) for k in t] + [(x + s * 34 + s * 14, 274)]
        return line(top + mid + end, "f-key")
    rows = [(92, 88), (150, 118), (208, 74)]
    save("structured-output", "The braces and keys are fixed. The model only fills in the values.",
         brace(40, 1), brace(440, -1),
         *[line([(112, y), (112 + a, y)]) for y, a in rows],
         *[dots([(112 + a + 20, y - 7), (112 + a + 20, y + 7)], r=2.5) for y, a in rows],
         *[block(112 + a + 42, y - 15, 62, 30, "f-key") for y, a in rows])


def rag():
    rng = np.random.default_rng(3)
    picked = {1, 4, 5}
    ys = [30 + 34 * i for i in range(8)]
    ends = 40 + rng.uniform(150, 210, 8)
    ring_at = (404, 150)
    save("retrieval-augmented-generation", "A few passages are pulled from the blog and handed to the model with the question.",
         *[line([(40, y), (e, y)]) for i, (y, e) in enumerate(zip(ys, ends)) if i not in picked],
         *[line([(40, ys[i]), (ends[i], ys[i])], "f-key") for i in sorted(picked)],
         *[arrow((ends[i] + 14, ys[i]), (ring_at[0] - 46, ring_at[1] + (ys[i] - 150) * .22), "f-key") for i in sorted(picked)],
         ring(*ring_at, 38, "f-key"), dots([ring_at], "f-key-dot", 9))


def two_ways():
    under = lambda k: line([(280 + 12 * k, 186 + 10 * k), (280 + 12 * k, 258 + 10 * k), (196 + 12 * k, 258 + 10 * k)])
    pages = [block(196, 186, 84, 72), *[under(k) for k in (1, 2)]]
    save("fine-tuning-or-retrieval", "Two ways to an answer: through the weights, or through the page.",
         ring(238, 78, 44), dots([(222, 66), (254, 66), (238, 94)], r=6),
         arrow((62, 138), (186, 88), "f-line"), arrow((290, 88), (412, 138), "f-line"),
         *pages, *[line([(210, y), (262, y)], "f-key") for y in (206, 222, 238)],
         arrow((62, 162), (184, 218), "f-key"), arrow((318, 218), (412, 162), "f-key"),
         dots([(44, 150), (432, 150)], "f-key-dot", 12))


def tool_answer():
    # 2020 × 924: số thật ở trên, số công cụ trả về ở dưới, khác một chữ số.
    X = lambda i: 30 + 61 * i
    cell = lambda i, y, cls: block(X(i), y, 50, 62, cls)
    seg = {"1": "bc", "4": "fgbc", "6": "afgedc", "8": "abcdefg", "0": "abcdef", "9": "abcdfg"}
    def digit(d, i, y, cls):
        x, t, w, h = X(i) + 16, y + 14, 18, 17
        at = {"a": [(x, t), (x + w, t)], "b": [(x + w, t), (x + w, t + h)], "c": [(x + w, t + h), (x + w, t + 2 * h)],
              "d": [(x, t + 2 * h), (x + w, t + 2 * h)], "e": [(x, t + h), (x, t + 2 * h)], "f": [(x, t), (x, t + h)], "g": [(x, t + h), (x + w, t + h)]}
        return "".join(line(at[s], cls) for s in seg[d])
    true, told = "1866480", "1869480"
    save("tool-calling", "2020 × 924, and what the calculator said. One digit is off.",
         *[cell(i, 58, "f-line") + digit(d, i, 58, "f-line") for i, d in enumerate(true)],
         *[cell(i, 180, "f-key" if told[i] != true[i] else "f-line") + digit(d, i, 180, "f-key" if told[i] != true[i] else "f-line") for i, d in enumerate(told)],
         arrow((X(3) + 25, 130), (X(3) + 25, 170), "f-key"))


def agent_loop():
    c, r = np.array([214, 150]), 104
    at = lambda deg: c + r * np.array([np.cos(np.radians(deg)), np.sin(np.radians(deg))])
    arc = lambda a, b: [at(t) for t in np.linspace(a, b, 40)]
    stops = [-90, 30, 150]
    parts = []
    for a in stops:
        pts = arc(a + 17, a + 120 - 22)
        parts += [line(pts, "f-key"), arrow(pts[-4], at(a + 120 - 17), "f-key")]
    save("agent-loop", "Ask, run, read, and around again until the model answers.",
         *parts, *[ring(*at(a), 24) for a in stops], dots([at(a) for a in stops], r=6),
         arrow(at(-90) + (34, 0), (452, 46), "f-line"))


def agent_scores():
    # Mười hai việc, ba lượt; 2 là đúng và có chạy code để ra số, 1 là đúng mà không rõ nguồn.
    SCORES = [[2, 2, 2], [2, 2, 2], [0, 0, 0], [2, 2, 2], [2, 2, 2], [2, 2, 2], [2, 2, 2], [0, 0, 2], [1, 2, 1], [2, 2, 2], [0, 2, 2], [2, 2, 0]]
    X, Y = (lambda i: 40 + 36.4 * i), (lambda j: 84 + 66 * j)
    good = [(i, j) for i, row in enumerate(SCORES) for j, v in enumerate(row) if v == 2]
    luck = [(i, j) for i, row in enumerate(SCORES) for j, v in enumerate(row) if v == 1]
    bad = [(i, j) for i, row in enumerate(SCORES) for j, v in enumerate(row) if v == 0]
    save("evaluating-agents", "Twelve tasks, three runs each. Hollow rings are right answers no tool ever printed.",
         *[line([(X(i) - 8, Y(j) - 8), (X(i) + 8, Y(j) + 8)]) + line([(X(i) - 8, Y(j) + 8), (X(i) + 8, Y(j) - 8)]) for i, j in bad],
         *[ring(X(i), Y(j), 11, "f-key") for i, j in luck], dots([(X(i), Y(j)) for i, j in good], "f-key-dot", 11))


def tool_kits():
    KIT_SCORES = [15, 12, 5, 15, 12]
    X, w, base = (lambda i: 46 + 82 * i), 54, 272
    Y = scale(0, 18, 0, 236)
    worst = int(np.argmin(KIT_SCORES))
    save("designing-tools", "The same model and six tasks, with five different sets of tools.",
         line([(20, base), (460, base)]),
         *[block(X(i), base - Y(v), w, Y(v), "f-key" if i == worst else "f-line") for i, v in enumerate(KIT_SCORES)],
         *[block(X(i), base - Y(v), w, Y(v), "f-area") for i, v in enumerate(KIT_SCORES) if i == worst])


def plan_paths():
    rng = np.random.default_rng(4)
    t = np.linspace(0, 1, 9)
    wander = np.column_stack([60 + 360 * t, 92 + np.r_[0, rng.uniform(-52, 52, 7), 0]])
    save("agent-planning", "One path was drawn in advance, the other was found along the way.",
         line(wander), dots(wander, r=6), line([(60, 226), (420, 226)], "f-key"),
         dots([(60 + 90 * i, 226) for i in range(5)], "f-key-dot", 8))


def wrong_note():
    rows = [(74, 150), (106, 126), (138, 142), (170, 108)]
    page = lambda x: block(x, 36, 178, 228)
    text = lambda x, skip: "".join(line([(x + 24, y), (x + 24 + w, y)]) for i, (y, w) in enumerate(rows) if i != skip)
    save("agent-memory", "One wrong line in yesterday's notes, copied into today's.",
         page(30), page(272), text(30, 2), text(272, 2),
         line([(54, 138), (190, 138)], "f-key"), line([(296, 138), (432, 138)], "f-key"),
         arrow((216, 138), (264, 138), "f-key"), line([(54, 202), (166, 202)]), line([(296, 202), (420, 202)]))


def messages():
    a, b = 110, 370
    ys = [58, 92, 134, 168, 210, 244]
    save("model-context-protocol", "Three requests and three replies between an agent and an MCP server.",
         line([(a, 26), (a, 276)]), line([(b, 26), (b, 276)]),
         *[arrow((a + 14, y), (b - 14, y), "f-key") if i % 2 == 0 else arrow((b - 14, y), (a + 14, y), "f-line") for i, y in enumerate(ys)],
         dots([(a, 26), (b, 26)], r=8))


def planted_line():
    ys = [66, 94, 122, 150, 178, 206, 234]
    ws = [180, 156, 188, 172, 164, 184, 120]
    save("prompt-injection", "A page of ordinary text with one line meant for the agent.",
         block(30, 30, 240, 240), *[line([(56, y), (56 + w, y)], "f-key" if i == 3 else "f-line") for i, (y, w) in enumerate(zip(ys, ws))],
         arrow((290, 150), (356, 150), "f-key"), block(368, 108, 78, 84, "f-key"),
         line([(384, 136), (430, 136)], "f-key"), line([(384, 160), (414, 160)], "f-key"))


def claims_held():
    # Số seed, trên 100, mà mỗi kết luận của blog còn đúng.
    held = [100, 100, 100, 95, 95, 94, 92, 80, 47, 44, 35, 23]
    X, Y = scale(0, 100, 30, 450), (lambda i: 30 + 22 * i)
    save("agent-that-reruns-this-blog", "Twelve claims from this blog and how often each one holds under a new seed.",
         *[line([(X(0), Y(i)), (X(100), Y(i))]) for i in range(12)],
         *[line([(X(0), Y(i)), (X(v), Y(i))], "f-key") for i, v in enumerate(held)],
         dots([(X(v), Y(i)) for i, v in enumerate(held)], "f-key-dot", 6))


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for draw in (roadmap, linear_regression, overfitting, many_features, gradient_descent, sgd, cross_validation, vectors,
                 matrices, eigenvectors, derivatives, statistics, bayes, distributions, likelihood, entropy,
                 regularization, logistic, cross_entropy, softmax, classification_metrics, neighbors, naive_bayes,
                 decision_tree, bagging, random_forest, adaboost, gradient_boosting, xgboost, lightgbm, shap,
                 k_means, pca, mixture, tabular_project, first_network, backprop, training_loop, momentum,
                 adaptive_steps, schedules, vanishing, batch_normalization, dropout, convolution, cnn, normalization_axes, residual, transfer, soft_targets, tokenization, word_vectors, language_model,
                 recurrent, gates, seq2seq, attention, transformer, tiny_gpt, contextual, experts, patches, shifted_windows, search,
                 base_model, next_token, kv_cache, quantized, lora, assistant, rewards, prompts, json_shape, rag, two_ways,
                 tool_answer, agent_loop, agent_scores, tool_kits, plan_paths, wrong_note, messages, planted_line,
                 claims_held):
        draw()
    (OUT / "captions.json").write_text(json.dumps(captions, ensure_ascii=False, indent=2) + "\n")
