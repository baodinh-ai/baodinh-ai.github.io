# %% di_ve
import sys
from mcp_client import Client

c = Client([sys.executable, "mcp_server.py"], show=True)
c.send("server/discover")
# %% ds
tools = c.tools()
# %% goi
print(c.call("find_posts", query="AdaBoost"))
# %% loi
c.call("read_code", slug="no-such-post")
# %% noi
from agent import run
from tasks import TASKS
from tools import TOOLS

c.show = False
tools["run_python"] = TOOLS["run_python"]
messages = run(TASKS[4][0], tools)
print([call["function"]["name"] for m in messages
       for call in m.get("tool_calls") or []])
print(messages[-1]["content"])
# %% dem
from llm import ask

def tokens(tools):
    reply = ask([{"role": "user", "content": "Hello"}], tools,
                max_tokens=1)
    return reply["usage"]["prompt_tokens"]

bare = tokens(None)
print("no tools:", bare, "tokens")
for n in (1, 2, 3):
    some = dict(list(tools.items())[:n])
    print(f"{n} tools: {tokens(some) - bare} more tokens")
many = {f"tool_{i}": tools["read_code"] for i in range(50)}
print(f"50 tools: {tokens(many) - bare} more tokens")
# %% cu
import json

c.p.stdin.write(json.dumps({
    "jsonrpc": "2.0", "id": 99, "method": "initialize",
    "params": {"protocolVersion": "2025-11-25"}}) + "\n")
c.p.stdin.flush()
print(c.p.stdout.readline() or "(no reply)")
