"""Talk to llama-server, with or without tools."""
import json
import urllib.request

SERVER = "http://127.0.0.1:8088"


def post(path, **body):
    request = urllib.request.Request(
        SERVER + path, json.dumps(body).encode(),
        {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=900) as r:
        return json.load(r)


def describe(tools):           # the JSON the API expects
    return [{"type": "function", "function": {
        "name": name, "description": what,
        "parameters": {
            "type": "object", "required": list(needs),
            "properties": {
                k: {"type": "string", "description": v}
                for k, v in needs.items()}}}}
            for name, (_, what, needs) in tools.items()]


def ask(messages, tools=None, **more):
    body = {"messages": messages, "temperature": 0.7,
            "max_tokens": 3000, **more}
    if tools:
        body["tools"] = describe(tools)
    return post("/v1/chat/completions", **body)
