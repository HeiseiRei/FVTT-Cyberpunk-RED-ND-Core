import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

const loader = registerHooks({
  resolve(specifier, context, nextResolve) {
    if ((!context.parentURL?.endsWith("/cpr-auto-damage.js") &&
         !context.parentURL?.endsWith("/cpr-chat.js")) ||
        specifier.endsWith("damage-target.js") ||
        specifier.endsWith("/cpr-auto-damage.js") ||
        specifier.endsWith("/cpr-chat.js")) return nextResolve(specifier, context);
    const stub = specifier.endsWith("cpr-rolls.js")
      ? "export class CPRRoll {} export class CPRDamageRoll {} export class CPRInitiative {}"
      : `export default {
          Localize: key => key, DisplayMessage() {}, isNumeric: Number.isFinite,
          Format: key => key, GetEventDatum: (_event, key, button) => button[key],
          showDialog: data => globalThis.testDamageDialog(data)
        };`;
    return { url: `data:text/javascript,${encodeURIComponent(stub)}`, shortCircuit: true };
  },
});
const { default: AutoDamage } = await import("../modules/combat/cpr-auto-damage.js");
const { default: Chat } = await import("../modules/chat/cpr-chat.js");
loader.deregister();

function fixture() {
  const calls = [];
  const makeActor = label => ({
    id: "base", type: "character", isOwner: true,
    async _applyDamage(...args) { calls.push({ label, args }); },
    async _reverseDamage(...args) { calls.push({ label, args, undo: true }); },
  });
  const base = makeActor("base");
  const first = makeActor("first");
  const second = makeActor("second");
  const scene = { id: "scene", tokens: new Map() };
  const other = { id: "other", tokens: new Map() };
  const token = (id, actor, parent = scene) => ({ id, actor, actorId: actor.id, parent });
  scene.tokens.set("one", token("one", first));
  scene.tokens.set("two", token("two", second));
  scene.tokens.set("linked", token("linked", base));
  globalThis.canvas = { scene };
  globalThis.game = {
    system: { id: "cpr-test" },
    actors: new Map([[base.id, base]]),
    scenes: new Map([[scene.id, scene], [other.id, other]]),
  };
  return { calls, base, first, second, scene, other, token };
}

test("deleted token never resolves to or damages its base actor", async () => {
  const { calls, scene } = fixture();
  const target = { actorId: "base", tokenId: "one", sceneId: "scene" };
  scene.tokens.delete("one");
  assert.equal(AutoDamage.findActor(target), null);
  await AutoDamage.applyToTarget(target, { total: 4 });
  assert.deepEqual(calls, []);
});

test("deleted explicit scene cannot select a same-ID token on the canvas", async () => {
  const { calls } = fixture();
  const target = { actorId: "base", tokenId: "one", sceneId: "deleted" };
  assert.equal(AutoDamage.findActor(target), null);
  await AutoDamage.applyToTarget(target, { total: 4 });
  assert.deepEqual(calls, []);
});

test("valid unlinked, linked and actor-only targets remain supported", async () => {
  const { calls, base, second } = fixture();
  const actorOnly = { actorId: "base" };
  const linked = { actorId: "base", tokenId: "linked", sceneId: "scene" };
  const unlinked = { actorId: "base", tokenId: "two", sceneId: "scene" };
  assert.equal(AutoDamage.findActor(actorOnly), base);
  assert.equal(AutoDamage.findActor(linked), base);
  assert.equal(AutoDamage.findActor(unlinked), second);
  for (const target of [linked, unlinked, actorOnly]) {
    await AutoDamage.applyToTarget(target, { total: 4 });
  }
  assert.deepEqual(calls.map(call => call.label), ["base", "second", "base"]);
  assert.deepEqual(calls.map(call => call.args.at(-1)), [linked, unlinked, actorOnly]);
});

test("legacy token-only cards require an unambiguous token across scenes", () => {
  const { first, second, other, token } = fixture();
  const target = { actorId: "base", tokenId: "one" };
  assert.equal(AutoDamage.findActor(target), first);
  other.tokens.set("one", token("one", second, other));
  assert.equal(AutoDamage.findActor(target), null);
  assert.equal(AutoDamage.findActor({ ...target, sceneId: "other" }), second);
  assert.equal(AutoDamage.findActor({ ...target, sceneId: "scene", actorId: "different" }), null);
  assert.equal(AutoDamage.findActor({ actorId: "base", sceneId: "scene" }), null);
  assert.equal(AutoDamage.findActor(null), null);
});

function damageButton(tokenId = "one") {
  return {
    "data-scope": "local", "data-token-id": tokenId, "data-scene-id": "scene",
    "data-actor-id": "base", "data-total-damage": "4", "data-hp-reduction": "4",
    "data-action": "applyDamage",
  };
}

test("manual damage rechecks the exact token after the confirm dialog", async () => {
  const { calls, scene } = fixture();
  await Chat.damageApplication({ ctrlKey: true }, damageButton("two"));
  globalThis.testDamageDialog = async (data) => {
    scene.tokens.delete("one");
    return data;
  };
  await Chat.damageApplication({}, damageButton());
  await Chat.damageApplication({ ctrlKey: true }, damageButton());
  assert.deepEqual(calls.map(call => call.label), ["second"]);
});

test("undo on a stale card does nothing, and a valid card uses the recorded token", async () => {
  const { calls, scene } = fixture();
  let click;
  await Chat.chatListeners({ contains: () => true, addEventListener: (_name, run) => { click = run; } });
  const undo = tokenId => click({
    target: { closest: () => ({ ...damageButton(tokenId), "data-action": "reverseDamage" }) },
  });
  scene.tokens.delete("one");
  await undo("one");
  await undo("two");
  assert.deepEqual(calls.map(({ label, undo: reversal }) => [label, reversal]), [["second", true]]);
});

test("the GM receiver skips a token removed in transit", async () => {
  const { calls, first, scene } = fixture();
  first.isOwner = false;
  const gm = {};
  game.user = gm;
  game.users = { activeGM: gm };
  let message;
  let receive;
  game.socket = {
    emit: (_channel, data) => { message = data; },
    on: (_channel, listener) => { receive = listener; },
  };
  await AutoDamage.applyToTarget({ actorId: "base", tokenId: "one" }, { total: 4 });
  assert.deepEqual(message.target, { actorId: "base", tokenId: "one", sceneId: "scene" });
  scene.tokens.delete("one");
  AutoDamage.registerSocket();
  receive(message);
  assert.deepEqual(calls, []);
});
