#!/bin/bash
# dừng hàng đợi, mở lại máy chủ có đoán trước bằng n-gram, đo lại 8.2 khi máy đang rảnh, rồi chạy tiếp hàng đợi
cd "$(dirname "$0")/vi"; until ! pgrep -f lam_lai.py > /dev/null; do sleep 2; done
pkill -f hang_doi.sh; pkill -f chay_het.py; sleep 1; cp kq/hang_doi.txt kq/hang_doi_cu.txt
export CTX=131072 NP=8 THEM="--spec-type ngram-simple"; bash may_chu.sh 4B
for l in vi en; do (cd ../$l; python3 - <<'P'
import re
c = {x.split()[0]: "# %% " + x for x in re.split(r"^# %% ", open("p2.py").read(), flags=re.M)[1:]}
open("p2n.py", "w").write("".join(c[k] for k in ("mot", "nhat_ky", "chi_phi", "nhanh")))
P
  [ $l = vi ] && python o.py p2n || python run_cells.py p2n); done
setsid nohup bash hang_doi.sh > /dev/null 2>&1 &
sleep 1; echo ĐÃ CHẠY TIẾP
