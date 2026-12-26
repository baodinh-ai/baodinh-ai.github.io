import json
import subprocess
import sys

META = "io.modelcontextprotocol/"


class Client:
    def __init__(self, command, show=False):
        self.p = subprocess.Popen(
            command, text=True, stdin=subprocess.PIPE,
            stdout=subprocess.PIPE)
        self.count, self.show = 0, show

    def send(self, method, **p):
        self.count += 1
        p["_meta"] = {META + "protocolVersion": "2026-07-28",
                      META + "clientInfo": {"name": "agent",
                                            "version": "1.0"},
                      META + "clientCapabilities": {}}
        message = json.dumps(
            {"jsonrpc": "2.0", "id": self.count,
             "method": method, "params": p},
            ensure_ascii=False)
        self.p.stdin.write(message + "\n")
        self.p.stdin.flush()
        reply = self.p.stdout.readline()
        if self.show:
            print("→", message, "\n←", reply)
        reply = json.loads(reply)
        if "error" in reply:
            raise RuntimeError(reply["error"]["message"])
        return reply["result"]

    def call(self, name, **given):
        result = self.send("tools/call", name=name,
                           arguments=given)
        return "".join(c["text"] for c in result["content"])

    def tools(self):           # the shape the agent expects
        out = {}
        for t in self.send("tools/list")["tools"]:
            needs = {k: v["description"] for k, v in
                     t["inputSchema"]["properties"].items()}
            use = (lambda n: lambda **d: self.call(n, **d))
            out[t["name"]] = (use(t["name"]),
                              t["description"], needs)
        return out


if __name__ == "__main__":
    c = Client([sys.executable, "mcp_server.py"], show=True)
    c.send("server/discover")
    c.tools()
    print(c.call("find_posts", query="AdaBoost"))
