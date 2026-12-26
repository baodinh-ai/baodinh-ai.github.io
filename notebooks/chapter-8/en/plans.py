"""8.5: four ways to steer the same agent."""
import re

from agent import SYSTEM, loop, run
from llm import ask
from tasks import answer, unsourced
from tools import POSTS, TOOLS, find_posts, read_code, run_python


def say(messages, tools=None, seed=0, log=None, **more):
    reply = ask(messages, tools, seed=seed, **more)
    if log is not None:
        log.append(reply)
    return reply["choices"][0]["message"]


def in_words(task, seed=0, log=None):   # the plan is text
    m = [{"role": "system", "content": SYSTEM},
         {"role": "user", "content": task +
          "\n\nFirst write only a plan of three to five steps. "
          "Don't do anything yet."}]
    m.append(say(m, TOOLS, seed, log, tool_choice="none"))
    m.append({"role": "user",
              "content": "Now carry out that plan."})
    return loop(m, TOOLS, seed, log=log)


def last_block(reply):         # the last ```python block
    blocks = re.findall(r"```(?:python)?\n(.*?)```",
                        reply["content"], re.S)
    return blocks[-1] if blocks else None


def in_code(task, seed=0, log=None):    # the plan is a program
    from new_tools import run_ready
    m = [{"role": "user", "content": task +
          "\n\nWrite one Python program that does all of this in "
          "a single run. Two functions are ready to use: "
          "find_posts(query) returns lines of 'slug: title', "
          "read_code(slug) returns a post's code as a string; "
          "edit that string and run it with exec. Reply with "
          "one ```python block only."}]
    reply = say(m, None, seed, log)
    m.append(reply)
    code = last_block(reply)
    out = run_ready(code) if code else "No code found."
    m.append({"role": "tool", "tool_call_id": "1",
              "content": out})
    q = [m[0], reply, {"role": "user", "content":
         f"The program printed:\n{out}\n\nAnswer the original "
         'task with exactly one line that starts with "Answer:".'}]
    m.append(say(q, None, seed, log))
    return m


def checked(task, seed=0, log=None):    # code checks the answer
    m = [{"role": "system", "content": SYSTEM},
         {"role": "user", "content": task}]
    for attempt in range(3):
        loop(m, TOOLS, seed, log=log,
             max_steps=12 if attempt == 0 else 6)
        if m[-1]["role"] == "tool" or attempt == 2:
            break
        loose = unsourced(m)
        if not answer(m):
            note = 'There is no "Answer:" line yet.'
        elif loose:
            those = ", ".join(f"{v:g}" for v in loose)
            note = ("No tool printed these numbers from your "
                    f"answer: {those}. Run code to get them, "
                    "then answer again.")
        elif not any(x["role"] == "tool" for x in m):
            note = ("You haven't used any tool. Find and run "
                    "the code first.")
        else:
            break
        m.append({"role": "user", "content": note})
    return m


def fixed(task, seed=0, log=None):      # steps written by me
    m = [{"role": "user", "content": task}]
    found = find_posts(task)
    m.append({"role": "tool", "tool_call_id": "1",
              "content": found})
    pick = say([{"role": "user", "content":
        f"Task: {task}\n\nPosts:\n{found}\n\nWhich post has the "
        "code this task needs? Reply with the slug only, or "
        "NONE if no post is on this topic."}],
        None, seed, log, max_tokens=60)["content"]
    slug = next((s for s in sorted(POSTS, key=len, reverse=True)
                 if s in pick), None)
    if slug is None:
        return m + [{"role": "assistant", "content":
                     "Answer: the blog has no such post"}]
    code = read_code(slug)
    m.append({"role": "tool", "tool_call_id": "2",
              "content": code})
    q = [{"role": "user", "content":
          f"The post's code:\n```python\n{code}\n```\n\n"
          f"Task: {task}\n\nWrite one complete Python program "
          "that runs both the original and the changed version "
          "if they need comparing, and prints every number the "
          "answer needs. Reply with one ```python block only."}]
    for _ in range(3):
        reply = say(q, None, seed, log)
        code = last_block(reply)
        out = run_python(code) if code else "No code found."
        q += [reply, {"role": "user",
                      "content": "It printed:\n" + out}]
        m.append({"role": "tool", "tool_call_id": "3",
                  "content": out})
        if "Error" not in out and code:
            break
        q[-1]["content"] += "\nFix it and send the whole program."
    q[-1]["content"] += (f"\n\nNow answer: {task}\nExactly one "
                         'line that starts with "Answer:".')
    m.append(say(q, None, seed, log))
    return m


WAYS = {"steps": run, "in_words": in_words, "in_code": in_code,
        "checked": checked, "fixed": fixed}
