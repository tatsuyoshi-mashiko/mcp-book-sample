#!/usr/bin/env bash
set -euo pipefail

# 出典: Articles/下巻/第５章/5-7.md:247

openclaw cron add --name "朝の通知" --cron "0 9 * * *" --tz "Asia/Tokyo" \
  --session isolated --message "今日のタスクを確認して報告して"
