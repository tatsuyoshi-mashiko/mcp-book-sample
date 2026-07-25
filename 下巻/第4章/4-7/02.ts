// 出典: Articles/下巻/第４章/4-7.md:43

interface Resource {
  id: string;
  value: string;
}
async function fetchResource(id: string): Promise<Resource> {
  return { id, value: `resource-${id}` };
}

// ✅ 効率的: 並列処理
async function getMultipleResources(ids: string[]): Promise<Resource[]> {
  const promises = ids.map((id) => fetchResource(id));
  return Promise.all(promises); // すべて並列で取得
}

export { getMultipleResources };
