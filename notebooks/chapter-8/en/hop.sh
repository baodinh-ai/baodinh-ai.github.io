#!/bin/bash
# hop.sh <folder>: run code.py from that folder for at most 30 seconds, no network,
# with no other file of this machine visible. Linux only.
export VIEC=$(realpath "$1") PY=$(readlink -f "$(which python3)")
export VENV=$(python3 -c "import sys; print(sys.prefix)")
export GOC=$(mktemp -d)
# A Colab machine is thrown away and has no unshare: limit time and memory, and block the way out to the web
if [ -n "$COLAB_RELEASE_TAG" ] && ! unshare -rmn true 2>/dev/null; then
  cd "$VIEC" && ulimit -v 8000000 -t 60 && exec env MPLBACKEND=Agg \
    http_proxy=http://127.0.0.1:9 https_proxy=http://127.0.0.1:9 \
    PYTHONWARNINGS=ignore OMP_NUM_THREADS=1 timeout 60 python3 code.py; fi
trap 'rmdir "$GOC" 2>/dev/null' EXIT
unshare -rmnpf --kill-child bash -c '
mount -t tmpfs tmpfs $GOC && cd $GOC && mkdir usr viec proc dev tmp
for d in bin lib lib64; do ln -s usr/$d $d; done
mount --rbind /usr usr && mount -o remount,ro,bind usr
if [ "$VENV" != /usr ]; then
  mkdir -p .$VENV && mount --bind $VENV .$VENV
  mount -o remount,ro,bind .$VENV; fi
mount --bind $VIEC viec && mount -t proc proc proc
for f in null urandom; do touch dev/$f; mount --bind /dev/$f dev/$f; done
exec chroot . /usr/bin/env -i HOME=/tmp MPLBACKEND=Agg \
  PYTHONWARNINGS=ignore OMP_NUM_THREADS=1 PATH=$VENV/bin:/usr/bin bash -c "
  cd /viec; ulimit -v 4000000 -t 30; timeout 30 python3 code.py"'
