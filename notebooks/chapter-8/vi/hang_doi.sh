#!/bin/bash
# hang_doi.sh: mọi thí nghiệm, việc quan trọng trước; chạy lại thì bỏ qua lượt đã có. Máy chủ 4B phải đang chạy
export CTX=${CTX:-131072}; EN=../en; mkdir -p kq $EN/results; ln -sfn /content/blog $EN/blog
vi() { echo "=== $(date +%T) vi $*"; timeout 7200 "$@" 2>&1; }
en() { echo "=== $(date +%T) en $*"; (cd $EN; timeout 7200 "$@" 2>&1); }
{ export NP=8
  (vi python o.py p1) & (en python run_cells.py p1) & wait
  while pgrep -f "chay_het.py 8.3" > /dev/null; do sleep 2; done
  vi python o.py p2; en python run_cells.py p2; vi python o.py p7; en python run_cells.py p7
  vi python chay_het.py 8.3
  vi python chay_het.py 8.4
  vi python chay_het.py 8.5
  vi python ghi_chu.py
  vi python lua.py 4B
  vi python tu_soi.py goc goc
  vi python chay_het.py 8.3 _lap
  bash may_chu.sh 9B
  vi python lua.py 9B
  vi python chay_het.py 8.3 _9B
  vi python chay_het.py 8.4 _9B code sua
  bash may_chu.sh 2B
  vi python lua.py 2B
  vi python chay_het.py 8.3 _2B
  vi python chay_het.py 8.4 _2B code sua
  bash may_chu.sh 4B
  en bash queue.sh
  echo "=== $(date +%T) HẾT"; } > kq/hang_doi.txt 2>&1
