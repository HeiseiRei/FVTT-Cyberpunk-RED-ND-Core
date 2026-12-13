import SystemUtils from "/systems/cyberpunk-red-core/modules/utils/cpr-systemUtils.js";

const SYSTEM_ID = "cyberpunk-red-core";
let dvTablesPromise;
let tableErrorReported = false;
const attackButtonRequests = new WeakMap();

function localize(key, data) {
  return game.i18n.format(key, data);
}

function getRoot(html) {
  return html instanceof HTMLElement ? html : html?.[0];
}

function getEligibleWeapon(actor, itemId) {
  if (!["character", "mook"].includes(actor?.type)) return null;
  const weapon = actor.items.get(itemId);
  if (!weapon?.system?.isRanged || !weapon.system.dvTable) return null;
  const equippedIds = new Set(
    (actor.system.weapons?.equipped ?? []).map((item) => item.id)
  );
  return equippedIds.has(weapon.id) ? weapon : null;
}

function getSheetAttackSituation(actor) {
  if (!canvas.ready || !canvas.tokens.active) return null;

  const actorTokens = canvas.tokens.placeables.filter(
    (token) => token.actor === actor
  );
  const controlledActorTokens = canvas.tokens.controlled.filter(
    (token) => token.actor === actor
  );
  const shooter = controlledActorTokens.length === 1
    ? controlledActorTokens[0]
    : actorTokens.length === 1
      ? actorTokens[0]
      : null;
  if (!shooter) return null;

  const targets = [...game.user.targets].filter(
    (token) =>
      token !== shooter &&
      token.document.parent?.id === canvas.scene.id
  );
  if (targets.length !== 1) return null;

  return { shooter, target: targets[0] };
}

function setAttackButtonLabel(button, text) {
  const label = button.querySelector(".cpr-nd-attack-label, .cpr3a-attack-label");
  if (!label) return;
  label.textContent = text;
}

function updateAttackButton(button, actor) {
  const label = button.querySelector(".cpr-nd-attack-label, .cpr3a-attack-label");
  if (!label) return;

  const defaultLabel = label.dataset.defaultLabel ?? label.textContent;
  const requestId = (attackButtonRequests.get(button) ?? 0) + 1;
  attackButtonRequests.set(button, requestId);

  const situation = getSheetAttackSituation(actor);
  const weapon = getEligibleWeapon(actor, button.dataset.itemId);
  if (!situation || !weapon) {
    setAttackButtonLabel(button, defaultLabel);
    return;
  }

  const distance = measureDistance(situation.shooter, situation.target).distance;
  resolveWeaponDv(actor, weapon, distance)
    .then((result) => {
      if (
        attackButtonRequests.get(button) !== requestId ||
        !button.isConnected
      ) {
        return;
      }

      let text = defaultLabel;
      if (result?.outOfRange && !button.closest(".cpr-sheet-nd-2077")) {
        text = game.i18n.localize("CPR.distanceDV.line.outOfRange");
      } else if (result?.outOfRange) {
        text = `${defaultLabel} · ${
          game.i18n.localize("CPR.distanceDV.line.outOfRange")
        }`;
      } else if (!result?.outOfRange && result?.dv !== null && result?.dv !== undefined) {
        const dc = localize("CPR.distanceDV.button.dc", { dv: result.dv });
        text = button.closest(".cpr-sheet-nd-2077")
          ? `${defaultLabel} · ${dc}`
          : dc;
      }

      const applyResult = () => {
        if (
          attackButtonRequests.get(button) !== requestId ||
          !button.isConnected
        ) {
          return;
        }

        const current = getSheetAttackSituation(actor);
        if (
          !current ||
          current.shooter !== situation.shooter ||
          current.target !== situation.target ||
          measureDistance(current.shooter, current.target).distance !== distance
        ) {
          return;
        }

        setAttackButtonLabel(button, text);
      };

      if (result?.outOfRange) {
        setTimeout(applyResult, 150);
      } else {
        applyResult();
      }
    })
    .catch(reportRangeDifficultyError);
}

function updateAttackButtons(actor, root) {
  for (const button of root.querySelectorAll(
    '.cpr-nd-weapon [data-cpr-nd-action="roll-weapon"], .cpr3a-weapon [data-cpr3a-action="roll-weapon"]'
  )) {
    updateAttackButton(button, actor);
  }
}

function refreshOpenAttackButtons() {
  if (!game.actors) return;

  for (const actor of game.actors.contents) {
    if (!["character", "mook"].includes(actor.type) || !actor.sheet?.rendered) {
      continue;
    }

    const root = getRoot(actor.sheet.element);
    if (root) updateAttackButtons(actor, root);
  }
}

async function getDvTables() {
  if (!dvTablesPromise) {
    dvTablesPromise = SystemUtils.GetDvTables().catch((error) => {
      dvTablesPromise = null;
      throw error;
    });
  }
  return dvTablesPromise;
}

function tableName(table) {
  return table.flags?.babele?.originalName ?? table.name;
}

function findTable(tables, name) {
  return tables.find((table) => table.name === name || tableName(table) === name);
}

function tableRows(table) {
  return table.results
    .filter((result) => result.type === "text" && result.range?.length === 2)
    .map((result) => {
      const value = (result.description ?? "").replace(/<[^>]*>/g, "").trim();
      const parsed = Number.parseInt(value, 10);
      return {
        from: Number(result.range[0]),
        to: Number(result.range[1]),
        dv: Number.isFinite(parsed) ? parsed : null,
      };
    })
    .filter((row) => Number.isFinite(row.from) && Number.isFinite(row.to));
}

export async function resolveWeaponDv(actor, weapon, distance) {
  const tables = await getDvTables();
  const base = findTable(tables, weapon.system.dvTable);
  if (!base) return null;

  const autofire =
    actor.getFlag(SYSTEM_ID, `firetype-${weapon.id}`) === "autofire";
  const activeTable =
    autofire
      ? findTable(tables, `${tableName(base)} (Autofire)`) ??
        findTable(tables, `${weapon.system.dvTable} (Autofire)`) ??
        base
      : base;
  const row = tableRows(activeTable).find(
    (entry) => distance >= entry.from && distance <= entry.to
  );

  return {
    table: activeTable,
    dv: row?.dv ?? null,
    outOfRange: !row || row.dv === null,
  };
}

function getDisplayedCenter(token) {
  const draggedToken = canvas.tokens._draggedToken;
  const context =
    draggedToken?.mouseInteractionManager?.interactionData?.contexts?.[
      token.id
    ];
  return context?.clonedToken?.center ?? token.center;
}

export function measureDistance(shooter, target) {
  const start = getDisplayedCenter(shooter);
  const end = getDisplayedCenter(target);
  return {
    start,
    end,
    distance: canvas.grid.measurePath([start, end]).distance,
  };
}

function refreshOnEvent() {
  refreshOpenAttackButtons();
}

function reportRangeDifficultyError(error) {
  if (!tableErrorReported) {
    tableErrorReported = true;
    console.error("cyberpunk-red-core | Failed to resolve range difficulty", error);
    ui.notifications.error(game.i18n.localize("CPR.distanceDV.error.tables"));
  }
}

export default function initializeDistanceDv() {
  Hooks.on("renderApplicationV2", (app, element) => {
    const actor = app.actor ?? app.document;
    const root = getRoot(element);
    if (root && ["character", "mook"].includes(actor?.type)) {
      updateAttackButtons(actor, root);
    }
  });
  Hooks.on("targetToken", (user) => {
    if (user.id === game.user.id) refreshOnEvent();
  });
  Hooks.on("controlToken", refreshOnEvent);
  Hooks.on("updateItem", refreshOnEvent);
  Hooks.on("createItem", refreshOnEvent);
  Hooks.on("updateActor", refreshOnEvent);
  Hooks.on("updateToken", refreshOnEvent);
  Hooks.on("moveToken", refreshOnEvent);
  Hooks.on("refreshToken", refreshOnEvent);
  Hooks.on("deleteItem", refreshOnEvent);
}
