"""8.9: twelve claims from this blog, each with a check in code."""
import contextlib
import io
import re

import numpy as np

from tools import read_code

def pair(pattern, o): return [float(v) for v in re.findall(pattern, o)]

# name: (post, the seed to change, the claim, the check)
CLAIMS = {
    "price": ("machine-learning-with-linear-regression", "default_rng(seed=42)",
              "the predicted price of the 75 m² house is within 0.1 billion dong of 4.15 billion, the price given by the formula",
              lambda g, o: abs(g["predict"](75, g["w"], g["b"]) - 4.15) <= .1),
    "slope": ("linear-regression-with-many-features", "default_rng(seed=42)",
              "the coefficient of the number of rooms is positive",
              lambda g, o: float(re.search(
                  r"\n\[ *(-?\d\S*) +(-?\d\S*) +\S+ +\S+ *\]", o)[2]) > 0),
    "deg15": ("overfitting-train-validation-test", "default_rng(seed=42)",
              "on 1,000 new houses, the degree-15 polynomial has a larger error than degree 1",
              lambda g, o: (lambda a: a[1] > a[0])(pair(r"degree  ?1?[15]: 20 [^\n]*new[^\n]* ([\d.e+]+)", o))),
    "pick": ("overfitting-train-validation-test", "default_rng(seed=2)",
             "the 20-house validation set picks a polynomial of degree 3 or lower",
             lambda g, o: float(re.search(r"degree (\d+), validation", o)[1]) <= 3),
    "lasso": ("regularization-ridge-lasso-elastic-net", "default_rng(seed=42)",
              "with λ = 0.01, Lasso has a smaller error than Ridge on new houses",
              lambda g, o: float(re.search(r"Lasso on new houses: ([\d.]+)", o)[1]) < float(re.search(r"λ = 0\.01 .*new houses ([\d.]+)", o)[1])),
    "logistic": ("logistic-regression", "default_rng(seed=42)",
                 "on 10,000 new houses, the model is less than 1 percentage point behind knowing the formula in advance",
                 lambda g, o: (lambda a: a[1] - a[0] < 1)(pair(r"(?:10,000 new houses|formula[^:\n]*): ([\d.]+)%", o))),
    "rounds": ("adaboost", "noise=0.2, random_state=0", "200 rounds beat 50 rounds on the test set",
               lambda g, o: (lambda a: a[1] > a[0])(pair(r"(?: 50|200) rounds: train.*test ([\d.]+)", o))),
    "flipped": ("adaboost", "default_rng(seed=0)", "when about 10% of the labels are flipped, 200 rounds are no better than 50 rounds on the test set",
                lambda g, o: (lambda a: a[1] <= a[0])(pair(r"(?: 50|200) rounds: they.*test ([\d.]+)", o))),
    "plusplus": ("k-means-clustering", "default_rng(seed=0)\n", "k-means++ reaches the best result more often than random starting centers",
                 lambda g, o: (lambda a: a[1] > a[0])(pair(r": (\d+)% of", o))),
    "groups": ("k-means-clustering", "default_rng(seed=0)\n", "the silhouette score is highest at k = 3",
               lambda g, o: np.argmax(pair(r"silhouette ([\d.]+)", o)[:7]) == 1),
    "network": ("first-neural-network", "noise=0.2, random_state=0", "at step 1,500, the neural network beats logistic regression by at least 5 percentage points on the test set",
                lambda g, o: float(re.search(r"step 1500.*test[^\d]*([\d.]+)", o)[1]) - float(re.search(r"logistic: ([\d.]+)", o)[1]) >= 5),
    "longer": ("first-neural-network", "noise=0.2, random_state=0", "training to step 1,500 gives a lower test accuracy than stopping at step 500",
               lambda g, o: float(re.search(r"step 1500.*test[^\d]*([\d.]+)", o)[1]) < float(re.search(r"step  500.*test[^\d]*([\d.]+)", o)[1])),
}


def with_seed(name, seed):     # the post's code with one seed changed
    slug, old, _, _ = CLAIMS[name]
    code = read_code(slug)
    assert code.count(old) >= 1, (name, old)
    return code.replace(old, re.sub(r"(seed|random_state)=\d+", lambda m: f"{m[1]}={seed}", old, count=1), 1)


def check(name, seed):         # run it here, without the agent
    out, g = io.StringIO(), {"__name__": "x"}
    code = with_seed(name, seed)
    if name in ("plusplus", "groups"): code = code.split("from sklearn.datasets import load_sample")[0]
    if name == "slope": code = code.split("feet =")[0]  # some seeds crash later on
    if name in ("network", "longer"): code = code.split("W1, W2 =")[0]
    with contextlib.redirect_stdout(out):
        exec(code, g)
    return bool(CLAIMS[name][3](g, out.getvalue()))
