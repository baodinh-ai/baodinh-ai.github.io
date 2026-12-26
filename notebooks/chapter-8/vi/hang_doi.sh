#!/bin/bash
# hang_doi.sh: chạy mọi thí nghiệm theo thứ tự ưu tiên; chạy lại thì bỏ qua lượt đã có
export NP=${NP:-8} CTX=${CTX:-131072}; mkdir -p kq
chay() { echo "=== $(date +%T) $*"; timeout 5400 "$@" 2>&1; }
{ bash may_chu.sh 4B
  [ -f kq/p1.json ] || chay python o.py p1
  chay python chay_het.py 8.3
  [ -f kq/p2.json ] || chay python o.py p2
  chay python chay_het.py 8.4
  chay python chay_het.py 8.5
  chay python ghi_chu.py
  chay python lua.py 4B
  chay python tu_soi.py goc goc
  bash may_chu.sh 9B
  chay python chay_het.py 8.3 _9B
  chay python chay_het.py 8.4 _9B code sua
  chay python lua.py 9B
  bash may_chu.sh 2B
  chay python chay_het.py 8.3 _2B
  chay python chay_het.py 8.4 _2B code sua
  chay python lua.py 2B
  bash may_chu.sh 4B
  chay python chay_het.py 8.3 _lap
  echo "=== $(date +%T) HẾT"; } > kq/hang_doi.txt 2>&1
