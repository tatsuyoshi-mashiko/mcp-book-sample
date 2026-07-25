// 出典: Articles/下巻/第４章/4-7.md:29

interface Resource {
  id: string;
  value: string;
}
async function fetchResource(id: string): Promise<Resource> {
  return { id, value: `resource-${id}` };
}

// ❌ 非効率: 順次処理
async function getMultipleResources(ids: string[]): Promise<Resource[]> {
  const results: Resource[] = [];
  for (const id of ids) {
    const resource = await fetchResource(id); // 1つずつ順番に取得
    results.push(resource);
  }
  return results;
}

export { getMultipleResources };
