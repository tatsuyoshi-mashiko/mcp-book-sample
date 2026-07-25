// 出典: Articles/下巻/第４章/4-4.md:361

import { readFile } from "node:fs/promises";

interface BinaryResource {
  contents: [{ uri: string; mimeType: string; blob: string }];
}

export async function readBinaryResource(uri: string): Promise<BinaryResource> {
  const files: Record<string, { path: string; mimeType: string }> = {
    "images://app/logo": {
      path: new URL("./assets/logo.png", import.meta.url).pathname,
      mimeType: "image/png",
    },
    "documents://app/guide": {
      path: new URL("./assets/guide.pdf", import.meta.url).pathname,
      mimeType: "application/pdf",
    },
  };
  const target = files[uri];
  if (!target) throw new Error(`不明なバイナリリソース: ${uri}`);
  const buffer = await readFile(target.path);
  return {
    contents: [
      { uri, mimeType: target.mimeType, blob: buffer.toString("base64") },
    ],
  };
}
