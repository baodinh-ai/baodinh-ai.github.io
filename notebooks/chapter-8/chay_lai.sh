#!/bin/bash
# dừng hàng đợi đang chạy rồi chạy lại bản mới; lượt đã xong được giữ
until ! pgrep -f "p7$" > /dev/null; do sleep 2; done
pkill -f hang_doi.sh; pkill -f chay_het.py; sleep 1
cd "$(dirname "$0")/vi" && cp kq/hang_doi.txt kq/hang_doi_cu.txt
setsid nohup bash hang_doi.sh > /dev/null 2>&1 &
