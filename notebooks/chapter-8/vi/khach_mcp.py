import json
import subprocess
import sys

META = "io.modelcontextprotocol/"


class Khach:
    def __init__(self, lenh, xem=False):
        self.p = subprocess.Popen(
            lenh, text=True, stdin=subprocess.PIPE,
            stdout=subprocess.PIPE)
        self.so, self.xem = 0, xem

    def gui(self, cach, **p):
        self.so += 1
        p["_meta"] = {META + "protocolVersion": "2026-07-28",
                      META + "clientInfo": {"name": "agent",
                                            "version": "1.0"},
                      META + "clientCapabilities": {}}
        tin = json.dumps({"jsonrpc": "2.0", "id": self.so,
                          "method": cach, "params": p},
                         ensure_ascii=False)
        self.p.stdin.write(tin + "\n")
        self.p.stdin.flush()
        ra = self.p.stdout.readline()
        if self.xem:
            print("→", tin, "\n←", ra)
        ra = json.loads(ra)
        if "error" in ra:
            raise RuntimeError(ra["error"]["message"])
        return ra["result"]

    def goi(self, ten, **doi_so):
        kq = self.gui("tools/call", name=ten,
                      arguments=doi_so)
        return "".join(c["text"] for c in kq["content"])

    def bo(self):              # đúng dạng mà agent nhận
        ra = {}
        for t in self.gui("tools/list")["tools"]:
            can = {k: v["description"] for k, v in
                   t["inputSchema"]["properties"].items()}
            ham = (lambda ten: lambda **d: self.goi(ten, **d))
            ra[t["name"]] = (ham(t["name"]), t["description"],
                             can)
        return ra


if __name__ == "__main__":
    k = Khach([sys.executable, "may_mcp.py"], xem=True)
    k.gui("server/discover")
    k.bo()
    print(k.goi("tim_bai", tu_khoa="AdaBoost"))
