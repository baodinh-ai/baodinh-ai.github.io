#!/bin/bash
# queue.sh: every experiment in order of priority; a second run skips what is done
export NP=${NP:-8} CTX=${CTX:-131072}; mkdir -p results
go() { echo "=== $(date +%T) $*"; timeout 5400 "$@" 2>&1; }
{ bash server.sh 4B
  [ -f results/p1.json ] || go python run_cells.py p1
  go python run_all.py 8.3
  [ -f results/p2.json ] || go python run_cells.py p2
  go python run_all.py 8.4
  go python run_all.py 8.5
  go python notes.py
  go python trick.py 4B
  go python self_check.py base base
  bash server.sh 9B
  go python run_all.py 8.3 _9B
  go python run_all.py 8.4 _9B code edit
  go python trick.py 9B
  bash server.sh 2B
  go python run_all.py 8.3 _2B
  go python run_all.py 8.4 _2B code edit
  go python trick.py 2B
  bash server.sh 4B
  go python run_all.py 8.3 _again
  echo "=== $(date +%T) DONE"; } > results/queue.txt 2>&1
