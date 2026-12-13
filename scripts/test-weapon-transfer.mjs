import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

const loader = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!context.parentURL?.endsWith("/cpr-actor-sheet.js") ||
        specifier.endsWith("/transfer-deletion.js")) return nextResolve(specifier, context);
    const stub = `export default { getDocTypesFromMixin: () => ["weapon", "gear"], GetUserSetting: () => false, GetInstallTree: item => item.installTree };
      export const ContainerUtils = {};`;
    return { url: `data:text/javascript,${encodeURIComponent(stub)}`, shortCircuit: true };
  },
});

class FoundrySheet {
  constructor(actor) { this.actor = actor; }

  async _onDrop(event) {
    return this._onDropItem(event, fromUuidSync(event.data.uuid));
  }

  async _onDropItem(event, item) {
    if (event.rejectCreation) return null;
    // Simulate the existing Foundry import contract. Loaded rounds move with
    // the weapon and the top-level ammo stack on the recipient starts empty.
    const copy = source => {
      const id = `copy-${source.id}`;
      const children = source.system.installedItems.list.map(childId => copy(source.actor.items.get(childId)).id);
      const created = fixtureItem(id, source.type, 0, children);
      created.system.magazine = structuredClone(source.system.magazine);
      this.actor.items.set(id, created);
      return created;
    };
    if (!event.pendingImport) return copy(item);
    const id = `copy-${item.id}`;
    const created = fixtureItem(id, item.type, 0, [...item.system.installedItems.list]);
    created.installTree = [{}];
    created.createInstalledItemsOnActor = async imported => {
      assert.equal(imported, true);
      if (event.rejectImport) throw new Error("Import failed");
      Object.assign(created, copy(item));
      this.actor.items.set(id, created);
      delete created.installTree;
    };
    this.actor.items.set(id, created);
    return created;
  }
}

globalThis.foundry = { applications: {
  ux: { TextEditor: { implementation: { getDragEventData: event => event.data } } },
  sheets: { ActorSheetV2: FoundrySheet },
  api: { HandlebarsApplicationMixin: base => base },
} };
const { CPRActorSheetV2 } = await import("../modules/actor/sheet/cpr-actor-sheet.js");
loader.deregister();

function fixtureItem(id, type, amount, children = []) {
  return { id, _id: id, type, isOwned: true, system: {
    amount, hasInstalled: Boolean(children.length), installedItems: { list: children },
  } };
}

async function transfer({
  shared = false, amount = 0, nested = false,
  rejectCreation = false, pendingImport = false, rejectImport = false,
} = {}) {
  const carrier = nested ? "mount" : "ammo";
  const outgoing = fixtureItem("outgoing", "weapon", 0, [carrier]);
  outgoing.system.magazine = { value: 4 };
  const ammo = fixtureItem("ammo", "ammo", amount);
  const items = [outgoing, ammo];
  if (nested) items.push(fixtureItem("mount", "gear", 1, ["ammo"]));
  if (shared) items.push(fixtureItem("remaining", "weapon", 0, [carrier]));
  const source = {
    id: "source", _id: "source", type: "character", system: {},
    items: new Map(items.map(item => [item.id, item])),
    async deleteEmbeddedDocuments(kind, ids, options) {
      assert.equal(kind, "Item");
      assert.deepEqual(options, { unloadAmmo: false, deleteInstalled: true });
      for (const id of ids) this.items.delete(id);
    },
  };
  for (const item of items) item.actor = source;
  outgoing.recursiveGetAllInstalledItems = () => nested ? [source.items.get("mount"), ammo] : [ammo];
  const destination = { _id: "destination", items: new Map() };
  globalThis.fromUuidSync = () => outgoing;
  globalThis.game = { actors: Object.assign([source], { tokens: {} }) };
  const sheet = new CPRActorSheetV2(destination);
  const drop = sheet._onDrop({
    data: { type: "Item", uuid: "fixture", system: { actorId: "source" } },
    rejectCreation, pendingImport, rejectImport,
  });
  if (rejectImport) await assert.rejects(drop, /Import failed/);
  else await drop;
  return { source, destination };
}

function checkDestination(destination, nested = false) {
  const weapon = destination.items.get("copy-outgoing");
  assert.equal(weapon.system.magazine.value, 4);
  assert.deepEqual(weapon.system.installedItems.list, [nested ? "copy-mount" : "copy-ammo"]);
  if (nested) assert.deepEqual(destination.items.get("copy-mount").system.installedItems.list, ["copy-ammo"]);
  assert.equal(destination.items.get("copy-ammo").system.amount, 0);
}

test("transfer leaves a shared empty ammo stack and its remaining link intact", async () => {
  const { source, destination } = await transfer({ shared: true });
  assert.equal(source.items.has("outgoing"), false);
  assert.equal(source.items.get("ammo")?.system.amount, 0);
  assert.deepEqual(source.items.get("remaining").system.installedItems.list, ["ammo"]);
  checkDestination(destination);
});

test("transfer removes an empty stack referenced only by the outgoing weapon", async () => {
  const { source, destination } = await transfer();
  assert.equal(source.items.size, 0);
  checkDestination(destination);
});

test("transfer leaves source stock and does not copy loose rounds", async () => {
  const { source, destination } = await transfer({ amount: 7 });
  assert.deepEqual([...source.items.keys()], ["ammo"]);
  assert.equal(source.items.get("ammo").system.amount, 7);
  checkDestination(destination);
});

test("transfer retains descendants of a shared installed item", async () => {
  const { source, destination } = await transfer({ shared: true, nested: true });
  assert.deepEqual([...source.items.keys()], ["ammo", "mount", "remaining"]);
  assert.deepEqual(source.items.get("mount").system.installedItems.list, ["ammo"]);
  assert.deepEqual(source.items.get("remaining").system.installedItems.list, ["mount"]);
  checkDestination(destination, true);
});

test("rejected destination creation preserves source items", async () => {
  const { source, destination } = await transfer({ shared: true, rejectCreation: true });
  assert.deepEqual([...source.items.keys()], ["outgoing", "ammo", "remaining"]);
  assert.equal(destination.items.size, 0);
});

test("direct destination creation resolves the linked stack before source deletion", async () => {
  const { source, destination } = await transfer({ shared: true, pendingImport: true });
  assert.deepEqual([...source.items.keys()], ["ammo", "remaining"]);
  checkDestination(destination);
});

test("rejected destination import keeps the source weapon and both source links", async () => {
  const { source } = await transfer({ shared: true, pendingImport: true, rejectImport: true });
  assert.deepEqual([...source.items.keys()], ["outgoing", "ammo", "remaining"]);
  for (const id of ["outgoing", "remaining"]) {
    assert.deepEqual(source.items.get(id).system.installedItems.list, ["ammo"]);
  }
});
