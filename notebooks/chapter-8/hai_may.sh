#!/bin/bash
# tạm: máy chủ thứ hai ở cổng 8089 cho phần tiếng Anh
cd /content; S=$(find llama -name llama-server | head -1); export LD_LIBRARY_PATH=/usr/lib64-nvidia:$(find $PWD/llama -name '*.so*' -printf '%h\n' | sort -u | paste -sd:)
curl -sf localhost:8089/health > /dev/null || { setsid nohup $S -hf unsloth/Qwen3.5-4B-GGUF:Q4_K_M --no-mmproj -ngl 99 -c 65536 -np 4 --jinja --reasoning off --cache-ram 512 -ctxcp 4 --spec-type ngram-simple --port 8089 > /content/may_chu_2.log 2>&1 &
for i in $(seq 60); do sleep 2; curl -sf localhost:8089/health > /dev/null && break; done; }
nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader; free -m | sed -n 2p
cd /content/blog/notebooks/chapter-8/en; sed -i 's/8088/8089/' llm.py; grep -n 8089 llm.py
NP=4 setsid nohup bash queue.sh > results/queue.txt 2>&1 &
sleep 5; pgrep -af 'queue.sh|run_all' | cut -c1-90
