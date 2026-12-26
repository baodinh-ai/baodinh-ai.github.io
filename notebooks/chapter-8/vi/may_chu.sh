#!/bin/bash
# may_chu.sh <cỡ: 2B|4B|9B>: tải llama.cpp và mô hình (lần đầu), rồi mở máy chủ ở cổng 8088
set -e; BAN=b13718; CO=${1:-4B}; cd /content
if [ ! -d llama ]; then mkdir llama
  for f in llama-$BAN-bin-ubuntu-cuda-12.8-x64 cudart-llama-$BAN-bin-ubuntu-cuda-12.8-x64; do
    curl -sL https://github.com/ggml-org/llama.cpp/releases/download/$BAN/$f.tar.gz | tar xz -C llama; done; fi
S=$(find llama -name llama-server | head -1); export LD_LIBRARY_PATH=/usr/lib64-nvidia:$(find $PWD/llama -name '*.so*' -printf '%h\n' | sort -u | paste -sd:)
pkill -x llama-server && sleep 3 || true
setsid nohup $S -hf unsloth/Qwen3.5-$CO-GGUF:Q4_K_M --no-mmproj -ngl 99 -c ${CTX:-196608} -np ${NP:-6} --jinja --reasoning off --cache-ram 1024 -ctxcp 6 $THEM --port 8088 > /content/may_chu.log 2>&1 &
for i in $(seq 200); do sleep 3; curl -sf localhost:8088/health > /dev/null && { echo "xong $CO"; nvidia-smi --query-gpu=name,memory.used,memory.total,driver_version --format=csv,noheader; exit; }; done
echo HỎNG; tail -30 /content/may_chu.log; exit 1
