import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { isDeepStrictEqual } from "node:util";

const actorModules = ["cpr-actor.js", "cpr-container.js", "sheet/cpr-container-sheet.js"];
const characterSheetStub = "export class CPRCharacterActorSheetV2 {}";
const moduleUrl = (source) => `data:text/javascript,${encodeURIComponent(source)}`;
const loader = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.endsWith("/item/stacking.js")) return nextResolve(specifier, context);
    if (!actorModules.some(file => context.parentURL?.endsWith(`/actor/${file}`)) &&
        !context.parentURL?.endsWith("/item/stacking.js")) {
      return nextResolve(specifier, context);
    }
    const source = specifier.endsWith("cpr-character-sheet.js")
      ? characterSheetStub
      : specifier.endsWith("cpr-mook-sheet.js")
        ? "export default class CPRMookActorSheet {}"
        : specifier.endsWith("cpr-rolls.js")
          ? "export {}"
          : specifier.endsWith("cpr-systemUtils.js")
            ? `export default {
              hasMixin: (type, mixin) => mixin === 'stackable' ? ['ammo', 'gear'].includes(type) : type === 'gear' && mixin === 'container',
              getDocTypesFromMixin: () => ['gear'],
              GetInstallTree: item => item.flags?.cpr?.cprInstallTree,
              SetInstallTree: (flags, tree) => { flags.cpr = { cprInstallTree: tree }; }
            }`
            : specifier.endsWith("/item/cpr-item.js")
              ? "export default class CPRItem { constructor(data) { Object.assign(this, data); } }"
              : specifier === "./cpr-actor-sheet.js"
                ? "export default class CPRActorSheet {}"
                : "export default { debug() {}, lawyer() {} }";
    return { url: moduleUrl(source), shortCircuit: true };
  },
});

class FoundryActor {
  items = [];
  effects = [];
  apps = {};
  async createEmbeddedDocuments(kind, documents, options) {
    assert.ok(["Item", "ActiveEffect"].includes(kind));
    const collection = kind === "Item" ? this.items : this.effects;
    this.lastCreation = { documents, options };
    return documents.map((document, index) => {
      const created = { ...document, id: document._id ?? `created-${index}` };
      collection.push(created);
      return created;
    });
  }
  async deleteEmbeddedDocuments(kind, ids, options) {
    assert.equal(kind, "ActiveEffect");
    const removed = this.effects.filter(effect => ids.includes(effect.id));
    this.effects = this.effects.filter(effect => !ids.includes(effect.id));
    this.lastDeletion = { ids, options };
    return removed;
  }
  async updateEmbeddedDocuments(kind, changes) {
    assert.equal(kind, "Item");
    return changes.map(change => {
      const item = this.items.find(entry => entry.id === change._id);
      item.system.amount = change["system.amount"];
      return item;
    });
  }
}

globalThis.Actor = FoundryActor;
globalThis.foundry = {
  utils: {
    equals: isDeepStrictEqual,
    duplicate: item => structuredClone(item),
    getProperty: () => true,
  },
  applications: { ux: { TextEditor: { implementation: {} } } },
};
const { default: CPRActor } = await import("../modules/actor/cpr-actor.js");
const { default: CPRContainerActor } = await import("../modules/actor/cpr-container.js");
const { CPRCharacterActorSheetV2 } = await import(
  moduleUrl(characterSheetStub)
);
const { default: CPRContainerActorSheet } = await import("../modules/actor/sheet/cpr-container-sheet.js");
loader.deregister();

function ammo(name, amount, id) {
  return { name, type: "ammo", system: { amount }, ...(id && { _id: id }) };
}

test("a purchase that updates a stack only credits the buyer once", async () => {
  const buyer = new CPRActor();
  const system = { price: { market: 20 } };
  buyer.items.push({ ...gear(3, system), id: "gear", _id: "gear" });
  const seller = new CPRContainerActor();
  seller.isOwner = true;
  const sheet = Object.assign(new CPRContainerActorSheet(), {
    actor: seller,
    tradePartnerId: "buyer",
  });
  globalThis.game = { system: { id: "cpr" }, actors: new Map([["buyer", buyer]]) };
  foundry.utils.duplicate = ({ createInstalledObjectData, ...data }) => structuredClone(data);

  await sheet._purchaseItem({
    ...gear(2, system), flags: {}, createInstalledObjectData: () => [],
  }, true);

  assert.deepEqual(buyer.items.map(item => item.system.amount), [5]);
});

function gear(amount, system = {}) {
  return {
    name: "Kit",
    type: "gear",
    system: { amount, brand: "ND", installedItems: { list: [] }, ...system },
  };
}

for (const [label, createActor] of [
  ["character", () => Object.assign(new CPRActor(), {
    type: "character", apps: { sheet: new CPRCharacterActorSheetV2() },
  })],
  ["mook", () => Object.assign(new CPRActor(), {
    type: "mook", apps: { sheet: { isCPRMookActorSheet: true } },
    async handleMookDraggedItem() {},
  })],
  ["container", () => new CPRContainerActor()],
]) {
  for (const sheetOpen of [false, true]) {
    test(`${label} delegates actor effect creation with sheet ${sheetOpen ? "open" : "closed"}`, async () => {
      const actor = createActor();
      if (!sheetOpen) actor.apps = {};
      actor.automaticallyStackItems = () => assert.fail("Effect reached item stacking");
      actor.handleMookDraggedItem = () => assert.fail("Effect reached mook item setup");

      const sameIdItem = { ...ammo("Existing ammo", 3, "same-id"), id: "same-id" };
      actor.items.push(sameIdItem);
      const payload = [
        { _id: "same-id", name: "Custom effect", system: {} },
        { name: "Pain Shock marker", flags: { "cpr-lethality-up": { painShock: true } } },
      ];
      const options = { keepId: true, createInstalled: true };
      const created = await actor.createEmbeddedDocuments("ActiveEffect", payload, options);
      assert.equal(actor.lastCreation.documents, payload);
      assert.equal(actor.lastCreation.options, options);
      assert.equal(created.length, 2);
      assert.equal(created[1].flags["cpr-lethality-up"].painShock, true);
      assert.deepEqual(actor.items, [sameIdItem]);
    });
  }

  test(`${label} deletes only the effect when an owned item shares its ID`, async () => {
    const actor = createActor();
    actor.getOwnedItem = () => assert.fail("Effect deletion looked up an owned item");
    const item = { ...ammo("Existing ammo", 3, "same-id"), id: "same-id" };
    const effect = { id: "same-id", name: "Custom effect" };
    actor.items.push(item);
    actor.effects.push(effect);

    const ids = [effect.id];
    const options = { render: false };
    assert.deepEqual(await actor.deleteEmbeddedDocuments("ActiveEffect", ids, options), [effect]);
    assert.equal(actor.lastDeletion.ids, ids);
    assert.equal(actor.lastDeletion.options, options);
    assert.deepEqual(actor.effects, []);
    assert.deepEqual(actor.items, [item]);
  });

  test(`${label} keeps plain gear separate from an upgraded stack`, async () => {
    const actor = createActor();
    actor.items.push({ ...gear(3, { installedUpgrades: [{}] }), id: "gear", _id: "gear" });
    await actor.createEmbeddedDocuments("Item", [gear(2)]);
    assert.deepEqual(actor.items.map(item => item.system.amount), [3, 2]);
  });

  test(`${label} keeps incoming upgraded gear separate from a plain stack`, async () => {
    const actor = createActor();
    actor.items.push({ ...gear(3), id: "gear", _id: "gear" });
    // Imported data has raw references and flags but no computed getter.
    const upgraded = gear(2, { installedItems: { list: ["upgrade"] } });
    upgraded.flags = { cpr: { cprInstallTree: [{ type: "itemUpgrade" }] } };
    await actor.createEmbeddedDocuments("Item", [upgraded]);
    assert.deepEqual(actor.items.map(item => item.system.amount), [3, 2]);
    assert.deepEqual(actor.items[1].system.installedItems.list, ["upgrade"]);
  });

  test(`${label} combines truly identical ammunition`, async () => {
    const actor = createActor();
    actor.items.push({ ...ammo("Match", 3, "ammo"), id: "ammo" });
    await actor.createEmbeddedDocuments("Item", [ammo("Match", 2)]);
    assert.deepEqual(actor.items.map(item => item.system.amount), [5]);
  });

  test(`${label} finds identical plain gear beyond an upgraded stack`, async () => {
    const actor = createActor();
    actor.items.push(
      { ...gear(3, { installedItems: { list: ["upgrade"] } }), id: "upgraded" },
      { ...gear(4), id: "plain", _id: "plain" }
    );
    await actor.createEmbeddedDocuments("Item", [gear(2)]);
    assert.deepEqual(actor.items.map(item => item.system.amount), [3, 6]);
  });

  test(`${label} keeps same-name items with different saved properties separate`, async () => {
    const actor = createActor();
    actor.items.push({ ...gear(3), id: "plain", _id: "plain" });
    await actor.createEmbeddedDocuments("Item", [gear(2, { brand: "Other" })]);
    assert.deepEqual(actor.items.map(item => item.system.amount), [3, 2]);
  });
  test(`${label} retains ID-less siblings following a stack merge`, async () => {
    const actor = createActor();
    actor.items.push({ ...ammo("Existing ammo", 3, "existing"), id: "existing" });
    const batch = [ammo("Existing ammo", 2), ammo("Loose ammo", 4), ammo("Boxed ammo", 6, "boxed")];

    const result = await actor.createEmbeddedDocuments("Item", batch);

    assert.deepEqual(actor.items.map(({ name, system }) => [name, system.amount]), [
      ["Existing ammo", 5], ["Loose ammo", 4], ["Boxed ammo", 6],
    ]);
    assert.deepEqual(result.map(item => item.id), ["created-0", "boxed", "existing"]);
    assert.equal(batch.length, 3);
  });

  test(`${label} excludes only core entries from a mixed batch`, async () => {
    const actor = createActor();
    const core = ammo("Core fixture", 1);
    core.system.core = true;
    const result = await actor.createEmbeddedDocuments("Item", [
      ammo("Loose ammo", 2), core, ammo("Boxed ammo", 5, "boxed"),
    ]);
    assert.deepEqual(result.map(({ name, system }) => [name, system.amount]), [
      ["Loose ammo", 2], ["Boxed ammo", 5],
    ]);
  });

  test(`${label} keeps explicitly split stacks separate`, async () => {
    const actor = createActor();
    actor.items.push({ ...ammo("Existing ammo", 3, "existing"), id: "existing" });
    await actor.createEmbeddedDocuments("Item", [ammo("Existing ammo", 2)], {
      CPRsplitStack: true,
    });
    assert.deepEqual(actor.items.map(item => item.system.amount), [3, 2]);
  });
}
