#!/bin/bash
# tạm: hang_doi.sh tới phần tiếng Anh thì dừng nó, vì queue.sh đang làm phần đó ở cổng 8089; rồi chạy nốt 2B và 9B
C8=/content/blog/notebooks/chapter-8; cd $C8/vi; export CTX=131072 NP=8 THEM="--spec-type ngram-simple"
cay() { echo $1; for c in $(pgrep -P $1); do cay $c; done; }
mo() { pkill -f -- '--port 8088'; sleep 4; sed 's/^pkill -x llama-server.*$//' may_chu.sh > /tmp/mo.sh; bash /tmp/mo.sh $1; }
chay() { curl -sf localhost:8088/health > /dev/null || mo $CO; echo "=== $(date +%T) $CO $*"; timeout 7200 python "$@" 2>&1; }
until grep -q "en python run_all" kq/hang_doi.txt; do sleep 2; done
kill $(cay $(pgrep -f 'bash hang_doi.sh' | head -1))
CO=4B; chay chay_het.py 8.3 _lap
for b in 8.3 8.4 8 8.5; do chay chay_het.py $b; done
chay ghi_chu.py; chay lua.py 4B; chay tu_soi.py goc goc; chay chay_het.py 8.3 _lap
CO=2B; mo 2B; for l in 1 2; do chay lua.py 2B; chay chay_het.py 8.3 _2B; chay chay_het.py 8.4 _2B code sua; done
while pgrep -f 'bash queue.sh' > /dev/null; do sleep 5; done
(cd $C8/en; NP=4 bash queue.sh >> results/queue.txt 2>&1)      # lượt hỏng được thử lại
pkill -f -- '--port 8089'; sleep 4
CO=9B; mo 9B; for l in 1 2; do chay chay_het.py 8.3 _9B; chay chay_het.py 8.4 _9B code sua; chay lua.py 9B; done
echo "=== $(date +%T) HẾT"
