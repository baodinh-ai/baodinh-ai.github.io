#!/bin/bash
# hang_doi.sh: mọi thí nghiệm, việc quan trọng trước; chạy lại thì bỏ qua lượt đã có, máy chủ chết thì mở lại
export CTX=${CTX:-131072} NP=8 THEM="--spec-type ngram-simple"; EN=../en; mkdir -p kq $EN/results; ln -sfn /content/blog $EN/blog
co() { CO=$1; bash may_chu.sh $CO; }
song() { curl -sf localhost:8088/health > /dev/null || { echo "máy chủ chết, mở lại $CO"; bash may_chu.sh $CO; }; }
vi() { song; echo "=== $(date +%T) $CO vi $*"; timeout 7200 "$@" 2>&1; }
en() { song; echo "=== $(date +%T) $CO en $*"; (cd $EN; timeout 7200 "$@" 2>&1); }
{ co 4B
  for lan in 1 2; do      # lượt hỏng vì máy chủ được thử lại ở lần hai
    for p in p1 p2 p7; do [ -s kq/$p.json ] || vi python o.py $p; [ -s $EN/results/$p.json ] || en python run_cells.py $p; done
    for b in 8.3 8.4 8 8.5; do vi python chay_het.py $b; done
    vi python ghi_chu.py; vi python lua.py 4B; vi python tu_soi.py goc goc
    for b in 8.3 8.4 8 8.5; do en python run_all.py $b; done
    en python notes.py; en python trick.py 4B; en python self_check.py base base
    vi python chay_het.py 8.3 _lap; en python run_all.py 8.3 _again
  done
  co 9B; vi python chay_het.py 8.3 _9B; vi python chay_het.py 8.4 _9B code sua; vi python lua.py 9B
  co 2B; vi python lua.py 2B; vi python chay_het.py 8.3 _2B; vi python chay_het.py 8.4 _2B code sua
  echo "=== $(date +%T) HẾT"; } > kq/hang_doi.txt 2>&1
