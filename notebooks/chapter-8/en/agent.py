import json

from llm import ask, describe
from tools import TOOLS

SYSTEM = """You work with the Python code of a blog about \
machine learning.
Use the tools to find posts, read their code, and run code.
When you are done, end with exactly one line that starts \
with "Answer:"."""


def use(tools, call):          # errors come back as text too
    try:
        function = tools[call["name"]][0]
        return str(function(**json.loads(call["arguments"])))
    except Exception as e:
        return f"Error {type(e).__name__}: {e}"


def loop(messages, tools=TOOLS, seed=0, max_steps=12,
         log=None):
    for step in range(max_steps):
        reply = ask(messages, tools, seed=seed)
        if log is not None:    # to count tokens and time
            log.append(reply)
        message = reply["choices"][0]["message"]
        messages.append(message)
        if not message.get("tool_calls"):
            break
        for call in message["tool_calls"]:
            result = use(tools, call["function"])
            messages.append({"role": "tool",
                             "tool_call_id": call["id"],
                             "content": result})
    return messages


def run(task, tools=TOOLS, system=SYSTEM, **more):
    messages = [{"role": "system", "content": system},
                {"role": "user", "content": task}]
    return loop(messages, tools, **more)
