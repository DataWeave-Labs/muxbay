export interface ITreeRecord {
  id?: string;
  parentId?: string | null;
}

const defaultGetNode = <T>(item: T): ITreeRecord => item as unknown as ITreeRecord;

/**
 * Walk backwards from the latest record with an id along `parentId` links
 * to reconstruct the active linear branch (cycle-safe).
 */
export const activeBranch = <T>(
  items: T[],
  getNode: (item: T) => ITreeRecord = defaultGetNode,
): T[] => {
  if (items.length === 0) return [];
  const withIds = items.filter((item) => {
    const id = getNode(item).id;
    return typeof id === 'string' && id.length > 0;
  });
  if (withIds.length === 0) return items;

  const byId = new Map<string, T>();
  for (const item of withIds) {
    byId.set(getNode(item).id as string, item);
  }

  const branch: T[] = [];
  const seen = new Set<string>();
  let cursor: T | undefined = withIds.at(-1);

  while (cursor) {
    const node = getNode(cursor);
    if (!node.id || seen.has(node.id)) break;
    branch.push(cursor);
    seen.add(node.id);
    cursor = typeof node.parentId === 'string' ? byId.get(node.parentId) : undefined;
  }

  return branch.reverse();
};
