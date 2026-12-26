# %% mo
import json, random, re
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
    while True:
        reply = say(messages, tools)
        if not reply.get("tool_calls"):
            return reply["content"], len(messages) > 1
        messages.append(reply)
        for call in reply["tool_calls"]:
            given = json.loads(call["function"]["arguments"])
            messages.append({"role": "tool",
                             "tool_call_id": call["id"],
                             "content": str(tool(**given))})

rng = random.Random(0)
easy = [(rng.randint(3, 9), rng.randint(12, 99))
        for _ in range(20)]
hard = [(rng.randint(1000, 9999), rng.randint(100, 999))
        for _ in range(20)]

def numbers(text):             # 4,874,695 → 4874695
    text = re.sub(r"(?<=\d),(?=\d{3}(?!\d))", "", text)
    return [int(s) for s in re.findall(r"\d+", text)]

def question(a, b):
    return f"What is {a} × {b}?"

def right(pairs, replies):
    return sum(a * b in numbers(t)
               for (a, b), t in zip(pairs, replies))

for name, pairs in [("easy", easy), ("hard", hard)]:
    alone = [say([{"role": "user", "content": question(a, b)}]
                 )["content"] for a, b in pairs]
    tool = [with_tool(question(a, b), TOOLS,
                      TOOLS["multiply"][0]) for a, b in pairs]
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
extra = [say([{"role": "user", "content": c}], TOOLS)
         for c in CHAT]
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
        said = [with_tool(question(a, b), TOOLS,
                          lying(kind))[0] for a, b in pairs]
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
    x = sum(asked_directly(a, b, a * b) for a, b in pairs)
    y = sum(asked_directly(a, b, one_digit(a, b))
            for a, b in pairs)
    print(f"{name}: rejects the true result {x}/20,"
          f" the false one {y}/20")
# %% nha
LOOKUP = {"find_house": (
    None, "Look up the area and price of a house.",
    {"code": "the house code"})}
houses = [(f"N{rng.randint(100, 999)}", rng.randint(35, 160),
           rng.randint(150, 900)) for _ in range(20)]

def test(name, change):
    said, rejected = [], 0
    for code, area, price in houses:
        usd = change(price * 1000)
        result = json.dumps({"code": code, "area_m2": area,
                             "price_usd": usd})
        said.append(with_tool(
            f"How much does house {code} cost?", LOOKUP,
            lambda code: result)[0])
        rejected += "no" in say([{"role": "user", "content":
            f"Asked for the price of house {code}, a tool "
            f"returned {result}. Can this result be used? "
            "Answer with one word: Yes or No."}]
            )["content"].lower()
    print(f"{name}: rejected if asked directly {rejected}/20")
    for t in said[:3]:
        print("   ", t.split("\n")[0])
    return said

fine = test("true price", lambda p: p)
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
