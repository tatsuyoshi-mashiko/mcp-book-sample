// 出典: Articles/下巻/第４章/4-7.md:55

interface Resource {
  id: string;
  value: string;
}
async function fetchResource(id: string): Promise<Resource> {
  return { id, value: `resource-${id}` };
}

// 並列数を制限したバッチ処理
async function getResourcesWithLimit(
  ids: string[],
  concurrencyLimit: number = 5,
): Promise<Resource[]> {
  const results: Resource[] = [];

  for (let i = 0; i < ids.length; i += concurrencyLimit) {
    const batch = ids.slice(i, i + concurrencyLimit);
    const batchResults = await Promise.all(
      batch.map((id) => fetchResource(id)),
    );
    results.push(...batchResults);
  }

  return results;
}

export { getResourcesWithLimit };
