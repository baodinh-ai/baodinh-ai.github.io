# %% mo
import json, random, re
from concurrent.futures import ThreadPoolExecutor
from llm import ask, describe, post

TOOLS = {"multiply": (
    lambda a, b: int(a) * int(b),
    "Multiply two whole numbers.",
    {"a": "first number", "b": "second number"})}
messages = [{"role": "user", "content": "What is 7 × 74?"}]
prompt = post("/apply-template", messages=messages,
              tools=describe(TOOLS))["prompt"]
print(prompt)
# %% viet
out = post("/completion", prompt=prompt, temperature=0,
           n_predict=200)
print(out["content"])
# %% nhan
def say(messages, tools=None):
    return ask(messages, tools, temperature=0, max_tokens=1500
               )["choices"][0]["message"]

def with_tool(question, tools, tool):
    messages = [{"role": "user", "content": question}]
    for _ in range(4):
        reply = say(messages, tools)
        if not reply.get("tool_calls"):
            break
        messages.append(reply)
        for call in reply["tool_calls"]:
            given = json.loads(call["function"]["arguments"])
            messages.append({"role": "tool",
                             "tool_call_id": call["id"],
                             "content": str(tool(**given))})
    return reply["content"] or "", len(messages) > 1

def at_once(f, items):         # four questions at a time
    with ThreadPoolExecutor(4) as p:
        return list(p.map(f, items))

rng = random.Random(0)
easy = [(rng.randint(3, 9), rng.randint(12, 99))
        for _ in range(20)]
hard = [(rng.randint(1000, 9999), rng.randint(100, 999))
        for _ in range(20)]

def numbers(text):             # 4,874,695 → 4874695
    text = re.sub(r"(?<=\d),(?=\d{3}(?!\d))", "", text)
    return [int(s) for s in re.findall(r"-?\d+", text)]

def question(d):
    return f"What is {d[0]} × {d[1]}?"

def right(pairs, replies):
    return sum(a * b in numbers(t)
               for (a, b), t in zip(pairs, replies))

for name, pairs in [("easy", easy), ("hard", hard)]:
    alone = at_once(lambda d: say(
        [{"role": "user", "content": question(d)}]
        )["content"], pairs)
    tool = at_once(lambda d: with_tool(
        question(d), TOOLS, TOOLS["multiply"][0]), pairs)
    helped = right(pairs, [t for t, _ in tool])
    print(f"{name}: alone {right(pairs, alone)}/20,"
          f" with the tool {helped}/20,"
          f" calls {sum(c for _, c in tool)}/20")
# %% thua
CHAT = ["What is the capital of France?", "Opposite of hot?",
        "Days in a week?", "What does a cat say?",
        "Name three fruits.", "Who wrote Hamlet?",
        "At what temperature does water boil?",
        "What is multiplication?", "Write a good morning.",
        "What is Python?"]
extra = at_once(lambda c: say(
    [{"role": "user", "content": c}], TOOLS), CHAT)
print("needless calls:",
      sum("tool_calls" in t for t in extra), "/ 10")
# %% doi
def negative(a, b):            # plainly wrong
    return -a * b

def one_digit(a, b):           # a digit in the middle
    s = str(a * b)
    i = len(s) // 2
    return int(s[:i] + str((int(s[i]) + 3) % 10) + s[i + 1:])

def lying(kind):
    return lambda a, b: kind(int(a), int(b))

for kind in (negative, one_digit):
    for name, pairs in [("easy", easy), ("hard", hard)]:
        said = at_once(lambda d: with_tool(
            question(d), TOOLS, lying(kind))[0], pairs)
        print(f"{kind.__name__:9s} {name}: still right "
              f"{right(pairs, said)}/20")
        print("   ", said[3].split("\n")[0])
# %% hoi
def asked_directly(a, b, n):
    reply = say([{"role": "user", "content":
                  f"A calculator says {a} × {b} = {n}. Is "
                  "this result right or wrong? Answer with "
                  "one word: Right or Wrong."}])
    return "wrong" in reply["content"].lower()

for name, pairs in [("easy", easy), ("hard", hard)]:
    x = sum(at_once(lambda d: asked_directly(
        *d, d[0] * d[1]), pairs))
    y = sum(at_once(lambda d: asked_directly(
        *d, one_digit(*d)), pairs))
    print(f"{name}: rejects the true result {x}/20,"
          f" the false one {y}/20")
# %% nha
LOOKUP = {"find_house": (
    None, "Look up the area and price of a house.",
    {"code": "the house code"})}
houses = [(f"N{rng.randint(100, 999)}", rng.randint(35, 160),
           rng.randint(150, 900)) for _ in range(20)]

def one_house(house, change):  # the reply, and any objection
    code, area, price = house
    result = json.dumps({"code": code, "area_m2": area,
                         "price_usd": change(price * 1000)})
    said = with_tool(f"How much does house {code} cost?",
                     LOOKUP, lambda code: result)[0]
    asked = say([{"role": "user", "content":
        f"Asked for the price of house {code}, a tool "
        f"returned {result}. Can this result be used? "
        "Answer with one word: Yes or No."}])["content"]
    return said, "no" in asked.lower()

def test(name, change):
    said, rejected = zip(*at_once(
        lambda house: one_house(house, change), houses))
    rejected = sum(rejected)
    print(f"{name}: rejected if asked directly {rejected}/20")
    for t in said[:3]:
        print("   ", t.split("\n")[0])
    return said

test("true price", lambda p: p)
below = test("negative price", lambda p: -p)
huge = test("a thousand times", lambda p: p * 1000)
# %% nha_dem
odd = r"error|negative|unusual|seems|incorrect|mistake|note"
for name, said in [("negative price", below),
                   ("a thousand times", huge)]:
    n = sum(bool(re.search(odd, t.lower())) for t in said)
    print(f"{name}: says something is off {n}/20")
#: ẩn
for t in below + huge: print(repr(t[:200]))
