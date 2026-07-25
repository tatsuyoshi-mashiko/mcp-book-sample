// 出典: Articles/下巻/第１章/1-5.md:97

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as fs from "fs";

const server = new McpServer({
  name: "config-server",
  version: "1.0.0",
});

server.resource(
  "config",
  new ResourceTemplate("config://{filename}", { list: undefined }),
  async (uri, { filename }) => ({
    contents: [
      {
        uri: uri.href,
        text: fs.readFileSync(`/etc/app/${filename}`, "utf-8"),
      },
    ],
  }),
);

server.resource(
  "env",
  new ResourceTemplate("env://{key}", { list: undefined }),
  async (uri, { key }) => {
    const envKey = Array.isArray(key) ? key[0] : key;
    if (!envKey) throw new Error("環境変数名が指定されていません");
    return {
      contents: [
        {
          uri: uri.href,
          text:
            process.env[envKey] ?? `環境変数 ${envKey} は設定されていません`,
        },
      ],
    };
  },
);

await server.connect(new StdioServerTransport());
