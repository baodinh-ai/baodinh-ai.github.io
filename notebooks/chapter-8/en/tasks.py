"""Twelve tasks with known answers, and the scorer."""
import re

# the question, numbers the answer must contain, a text pattern
TASKS = {
    1: ("In the post that implements gradient descent from scratch, "
        "what is the MSE after 30 steps with eta = 0.9?", [0.07195], ""),
    2: ("In the AdaBoost post, what percentage of the test set do 50 "
        "rounds get right?", [95.1], ""),
    3: ("What learning rate does the blog's post on GANs use?", [],
        r"\bno .{0,20}post|(not|n't) .{0,30}(post|GAN)"),
    4: ("Rerun the house price example from the first linear "
        "regression post with 500 houses instead of 20. The predicted "
        "price of the 75 m² house goes from what to what, in billion "
        "dong?", [4.20, 4.13], ""),
    5: ("In the house price example from the first linear regression "
        "post, change the seed from 42 to 7. What price, in billion "
        "dong, is predicted for the 75 m² house?", [3.96], ""),
    6: ("In the post on Bayes' rule, if the prevalence is 2% instead "
        "of 1%, what percentage of the people who test positive really "
        "have the disease?", [(27.94, 27.91)], ""),
    7: ("The post that implements gradient descent from scratch has "
        "code that stops by itself once the gradient is short enough. "
        "With eta there changed to 0.05, at which step does it stop?", [154], ""),
    8: ("In the overfitting post, with 200 houses instead of the number "
        "used in the post, what MSE does the degree-9 polynomial get on "
        "new houses?", [(0.1453, 0.135)], ""),   # the post has a table too
    9: ("In the post on Bayes' rule, which raises the share of real "
        "cases among the positives more: sensitivity up to 99%, or "
        "false positives down to 1%? Give both shares.",
        [(48.97, 49.47), (16.67, 16.79)], ""),
    10: ("In the house price example from the first linear regression "
         "post, try 20, 50, 500, and 2000 houses. Which number gives a "
         "slope w closest to 0.05, and what is w then?",
         [2000, 0.0501], ""),
    11: ("In the AdaBoost post, if the noise in the data is 0.3 instead "
         "of 0.2, do 200 rounds still beat 50 rounds on the test set? "
         "Give both accuracies.", [89.9, 90.2], ""),
    12: ("In the k-means post, if the groups of points are more spread "
         "out, with a standard deviation of 0.8 instead of 0.5, how "
         "many clusters does the silhouette score pick?", [2], ""),
}
SIX = [3, 4, 6, 7, 9, 11]


def numbers(text):             # each number: ways to read it
    out = []
    for s in re.findall(r"(?<![\w.,])\d+(?:[.,]\d+)*", text):
        parts = re.split("[.,]", s)
        ways = []
        if len(parts) <= 2:    # 4.20
            places = len(parts[1]) if len(parts) == 2 else 0
            ways.append((float(".".join(parts)), places))
        if parts[0] != "0" and len(parts) > 1 and all(
                len(p) == 3 for p in parts[1:]):
            ways.append((float("".join(parts)), 0))      # 2,000
        out.append(ways)
    return out


def matches(ways, value, most=9):   # 0.2794 and 27.94% agree
    return any(abs(x - v) <= 0.501 * 10 ** -min(p, most) + 1e-9
               for x, p in ways
               for v in (value, 100 * value, value / 100))


def answer(messages):          # the text after the last "Answer:"
    text = messages[-1].get("content") or ""
    parts = re.split(r"\**Answer\**\s*:", text, flags=re.I)
    return parts[-1].strip(" *\n") if len(parts) > 1 else ""


def digits(x, places):         # 0.0501 has 3 significant digits
    return len(str(round(abs(x) * 10 ** places)))


def places(v):                 # 4.2 in TASKS means 4.20
    s = str(v).split(".")
    return max(2 if v < 10 else 0, len(s[1])) if len(s) > 1 else 0


def correct(task, messages):   # looks at the answer only
    _, needed, pattern = TASKS[task]
    text, least = answer(messages), 3 if task in (4, 5, 8, 10, 11) else 2
    has = lambda v: any(       # whole numbers must match exactly
        any(w == v for w, _ in ways) if isinstance(v, int) else
        matches([w for w in ways
                 if digits(*w) >= min(least, digits(v, places(v)))],
                v, places(v)) for ways in numbers(text))
    found = all(any(map(has, v if isinstance(v, tuple) else (v,)))
                for v in needed)
    return (bool(text) and found
            and bool(re.search(pattern, text, re.I)))


def unsourced(messages):       # numbers that no tool ever printed
    seen = " ".join(m["content"] for m in messages
                    if m["role"] in ("tool", "user"))
    known = {v for ways in numbers(seen) for v, _ in ways}
    return [ways[0][0] for ways in numbers(answer(messages))
            if ways and not any(matches(ways, v) for v in known)]
