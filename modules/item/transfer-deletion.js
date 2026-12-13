/**
 * Filter the transfer's deletion candidates against installation links that
 * will remain on the source actor. The explicitly transferred item still moves.
 */
export function planTransferDeletion(actor, transferredId, candidateIds) {
  const deletions = new Set(candidateIds);
  if (deletions.size <= 1) return [...deletions];

  const candidatesByReference = new Map();
  const remaining = [actor];
  for (const item of actor.items.values()) {
    if (!deletions.has(item.id)) {
      remaining.push(item);
    } else if (item.id !== transferredId) {
      candidatesByReference.set(item.id, item);
      if (item.uuid) candidatesByReference.set(item.uuid, item);
    }
  }

  // Keeping a shared parent also keeps the children it still references.
  // Removing each retained ID from the set bounds traversal even with cycles.
  for (let index = 0; index < remaining.length; index += 1) {
    for (const reference of remaining[index].system?.installedItems?.list ?? []) {
      const item = candidatesByReference.get(reference);
      if (item && deletions.delete(item.id)) remaining.push(item);
    }
  }

  return [...deletions];
}
