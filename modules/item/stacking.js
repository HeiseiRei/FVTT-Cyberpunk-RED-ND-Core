import SystemUtils from "../utils/cpr-systemUtils.js";

function hasInstalledContents(item) {
  return Boolean(item.system.installedItems?.list?.length ||
    item.system.installedUpgrades?.length ||
    SystemUtils.GetInstallTree(item)?.length);
}

function comparableData(item) {
  const { system, flags = {}, effects = [], img } = item.toObject?.() ?? item;
  const { amount, ...properties } = system;
  return { properties, flags, effects, img };
}

/**
 * Merge a compatible input into an existing stack. Return the updated item
 * array, or an empty array when the input still needs to be created.
 */
export function stackIdenticalItem(actor, incoming) {
  if (!incoming.system || !SystemUtils.hasMixin(incoming.type, "stackable") ||
      hasInstalledContents(incoming)) return [];

  const data = comparableData(incoming);
  const match = actor.items.find(item =>
    item.type === incoming.type && item.name === incoming.name &&
    !hasInstalledContents(item) && foundry.utils.equals(comparableData(item), data)
  );
  if (!match) return [];

  const current = Number.parseInt(match.system.amount, 10);
  const added = Number.parseInt(incoming.system.amount, 10);
  const total = (Number.isNaN(current) ? 1 : current) + (Number.isNaN(added) ? 1 : added);
  return actor.updateEmbeddedDocuments(
    "Item", [{ _id: match.id, "system.amount": total }], { diff: false }
  );
}
