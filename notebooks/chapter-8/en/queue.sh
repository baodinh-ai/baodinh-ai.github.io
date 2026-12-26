#!/bin/bash
# queue.sh: every experiment in order of priority; a second run skips what is done. The 4B server must be up
export NP=${NP:-8}; mkdir -p results
go() { echo "=== $(date +%T) $*"; timeout 7200 "$@" 2>&1; }
[ -f results/p1.json ] || go python run_cells.py p1
[ -f results/p2.json ] || go python run_cells.py p2
[ -f results/p7.json ] || go python run_cells.py p7
go python run_all.py 8.3
go python run_all.py 8.4
go python run_all.py 8
go python run_all.py 8.5
go python notes.py
go python trick.py 4B
go python self_check.py base base
go python run_all.py 8.3 _again
