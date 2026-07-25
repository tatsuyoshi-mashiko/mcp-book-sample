#!/usr/bin/env bash
set -euo pipefail

# 出典: Articles/下巻/第５章/5-1.md:402

# サーバーを直接起動してログを確認
node ./tools/mcp-server/dist/index.js 2>&1 | tee mcp.log

# 別ターミナルからJSON-RPCリクエストを送信
echo '{"jsonrpc":"2.0","method":"tools/list","id":1}' | node ./tools/mcp-server/dist/index.js
