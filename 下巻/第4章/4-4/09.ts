// 出典: Articles/下巻/第４章/4-4.md:397

import { Server } from "@modelcontextprotocol/sdk/server/index.js";

export const server = new Server(
  { name: "realtime-server", version: "1.0.0" },
  {
    capabilities: {
      resources: {
        subscribe: true, // 購読機能を有効化
        listChanged: true, // リソース一覧変更の通知を有効化
      },
    },
  },
);
