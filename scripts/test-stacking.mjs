import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

const actorModules = ["cpr-actor.js", "cpr-container.js"];
const characterSheetStub = "export class CPRCharacterActorSheetV2 {}";
const moduleUrl = (source) => `data:text/javascript,${encodeURIComponent(source)}`;
const loader = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!actorModules.some(file => context.parentURL?.endsWith(`/actor/${file}`))) {
      return nextResolve(specifier, context);
    }
    const source = specifier.endsWith("cpr-character-sheet.js")
      ? characterSheetStub
      : specifier.endsWith("cpr-mook-sheet.js")
        ? "export default class CPRMookActorSheet {}"
        : specifier.endsWith("cpr-rolls.js")
          ? "export {}"
          : specifier.endsWith("cpr-systemUtils.js")
            ? "export default { getMixins: () => ['stackable'] }"
            : "export default { debug() {}, lawyer() {} }";
    return { url: moduleUrl(source), shortCircuit: true };
  },
});

class FoundryActor {
  items = [];
  apps = {};
  async createEmbeddedDocuments(kind, items) {
    assert.equal(kind, "Item");
    return items.map((item, index) => {
      const created = { ...item, id: item._id ?? `created-${index}` };
      this.items.push(created);
      return created;
    });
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
const { default: CPRActor } = await import("../modules/actor/cpr-actor.js");
const { default: CPRContainerActor } = await import("../modules/actor/cpr-container.js");
const { CPRCharacterActorSheetV2 } = await import(
  moduleUrl(characterSheetStub)
);
loader.deregister();

function ammo(name, amount, id) {
  return { name, type: "ammo", system: { amount }, ...(id && { _id: id }) };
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
