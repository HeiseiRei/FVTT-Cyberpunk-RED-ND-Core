/** Describe the exact token hit by a damage operation, or an actor-only hit. */
export function damageTargetFor(actor, token = actor.token) {
  return token
    ? { actorId: actor.id, tokenId: token.id, sceneId: token.parent?.id }
    : { actorId: actor.id };
}

/**
 * Resolve an explicit token within its scene. Old cards without a scene
 * can still identify a token if its ID occurs in exactly one scene.
 */
export function resolveDamageTarget(target) {
  const { actorId, tokenId, sceneId } = target ?? {};
  if (!tokenId) {
    const actor = sceneId ? null : game.actors.get(actorId);
    return actor ? { actor, target: { actorId } } : null;
  }

  let token;
  if (sceneId) {
    token = game.scenes.get(sceneId)?.tokens.get(tokenId);
  } else {
    for (const scene of game.scenes.values()) {
      const match = scene.tokens.get(tokenId);
      if (!match) continue;
      if (token) return null;
      token = match;
    }
  }

  const actor = token?.actor;
  if (!actor || (actorId && token.actorId !== actorId)) return null;
  return { actor, token, target: damageTargetFor(actor, token) };
}

/** Keep the resolved identity on the application card used to undo this hit. */
export function applyDamageToActor({ actor, target }, args) {
  if (actor.type === "demon" || actor.type === "blackIce") {
    return actor._applyDamage(args[0], target);
  }
  return actor._applyDamage(...args, target);
}
