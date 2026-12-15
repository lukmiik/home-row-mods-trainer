export function generateItems(
  pool: readonly string[],
  count: number,
  random: () => number = Math.random,
): string[] {
  if (pool.length === 0 || count <= 0) return [];
  if (pool.length === 1) return Array.from({ length: count }, () => pool[0]!);

  const items: string[] = [];
  let previous = "";

  for (let i = 0; i < count; i++) {
    let candidate = pool[Math.floor(random() * pool.length)]!;
    if (candidate === previous) {
      const nextIndex = (pool.indexOf(candidate) + 1) % pool.length;
      candidate = pool[nextIndex]!;
    }
    items.push(candidate);
    previous = candidate;
  }

  return items;
}
