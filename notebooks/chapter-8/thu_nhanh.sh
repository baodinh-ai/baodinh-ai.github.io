#!/bin/bash
# máy chủ phụ ở cổng 8089: đoán trước bằng n-gram có nhanh hơn khi chép code không
cd /content; S=$(find llama -name llama-server | head -1)
export LD_LIBRARY_PATH=/usr/lib64-nvidia:$(find $PWD/llama -name '*.so*' -printf '%h\n' | sort -u | paste -sd:)
$S --help 2>&1 | grep -A3 -- '--spec-type\|--draft-max\|--spec-draft-n-max' | cut -c1-200
hoi() { python3 - "$1" <<'P'
import json, sys, urllib.request
sys.path.insert(0, "/content/blog/notebooks/chapter-8/vi"); import os; os.chdir(sys.path[0])
from cong_cu import doc_code
c = doc_code("ml-la-gi-hoi-quy-tuyen-tinh")
b = {"messages": [{"role": "user", "content": f"```python\n{c}\n```\nChép lại cả chương trình, đổi n thành 500."}], "temperature": 0, "max_tokens": 600}
r = json.load(urllib.request.urlopen(urllib.request.Request("http://localhost:8089/v1/chat/completions", json.dumps(b).encode(), {"Content-Type": "application/json"})))
print(sys.argv[1], r["timings"], hash(r["choices"][0]["message"]["content"]) and len(r["choices"][0]["message"]["content"]))
P
}
for t in none ${@:-ngram-simple ngram-mod}; do
  $S -hf unsloth/Qwen3.5-4B-GGUF:Q4_K_M --no-mmproj -ngl 99 -c 8192 -np 1 --jinja --reasoning off --cache-ram 0 -ctxcp 6 --spec-type $t --port 8089 > /content/phu_$t.log 2>&1 & P=$!
  for i in $(seq 40); do sleep 1; curl -sf localhost:8089/health > /dev/null && break; done
  hoi $t; grep -i 'spec' /content/phu_$t.log | tail -3 | cut -c1-200; kill $P; wait $P 2>/dev/null
done
