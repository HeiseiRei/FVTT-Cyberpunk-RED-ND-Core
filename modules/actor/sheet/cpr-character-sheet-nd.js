import { CPRCharacterActorSheetV2 } from "./cpr-character-sheet.js";
import CPR from "../../system/config.js";
import Rules from "../../utils/cpr-rules.js";

const STAT_ORDER = ["int", "ref", "dex", "tech", "cool", "will", "move", "body"];
const STAT_LABELS = {
  int: "INT",
  ref: "REF",
  dex: "DEX",
  tech: "TECH",
  cool: "COOL",
  will: "WILL",
  move: "MOVE",
  body: "BODY",
};
const LIFEPATH_FIELDS = [
  { id: "culturalOrigin", label: "CPR.characterSheetND.dossier.field.culturalOrigin", group: "origin" },
  { id: "languages", label: "CPR.characterSheetND.dossier.field.languages", group: "origin" },
  { id: "personality", label: "CPR.characterSheetND.dossier.field.personality", group: "origin" },
  { id: "clothingStyle", label: "CPR.characterSheetND.dossier.field.clothingStyle", group: "origin" },
  { id: "hairStyle", label: "CPR.characterSheetND.dossier.field.hairStyle", group: "origin" },
  { id: "affectations", label: "CPR.characterSheetND.dossier.field.affectations", group: "origin" },
  { id: "valueMost", label: "CPR.characterSheetND.dossier.field.valueMost", group: "motives" },
  { id: "aboutPeople", label: "CPR.characterSheetND.dossier.field.aboutPeople", group: "motives" },
  { id: "valuedPerson", label: "CPR.characterSheetND.dossier.field.valuedPerson", group: "motives" },
  { id: "valuedPossession", label: "CPR.characterSheetND.dossier.field.valuedPossession", group: "motives" },
  { id: "familyBackground", label: "CPR.characterSheetND.dossier.field.familyBackground", group: "family" },
  { id: "childhoodEnvironment", label: "CPR.characterSheetND.dossier.field.childhoodEnvironment", group: "family" },
  { id: "familyCrisis", label: "CPR.characterSheetND.dossier.field.familyCrisis", group: "family" },
  { id: "roleLifepath", label: "CPR.characterSheetND.dossier.roleLifepath", group: "role" },
  { id: "friends", label: "CPR.characterSheetND.dossier.field.friends", group: "role" },
  { id: "enemies", label: "CPR.characterSheetND.dossier.field.enemies", group: "role" },
  { id: "tragicLoveAffairs", label: "CPR.characterSheetND.dossier.field.tragicLoveAffairs", group: "role" },
  { id: "lifeGoals", label: "CPR.characterSheetND.dossier.field.lifeGoals", group: "role" },
];
const SKILL_CATEGORY_LABELS = {
  awarenessSkills: "CPR.characterSheetND.skillCategory.awarenessSkills",
  bodySkills: "CPR.characterSheetND.skillCategory.bodySkills",
  controlSkills: "CPR.characterSheetND.skillCategory.controlSkills",
  educationSkills: "CPR.characterSheetND.skillCategory.educationSkills",
  fightingSkills: "CPR.characterSheetND.skillCategory.fightingSkills",
  performanceSkills: "CPR.characterSheetND.skillCategory.performanceSkills",
  rangedweaponSkills: "CPR.characterSheetND.skillCategory.rangedWeaponSkills",
  socialSkills: "CPR.characterSheetND.skillCategory.socialSkills",
  techniqueSkills: "CPR.characterSheetND.skillCategory.techniqueSkills",
};
const CYBERWARE_SLOT_FOUNDATION_TYPES = new Set([
  "cyberwareExternal",
  "cyberwareInternal",
  "fashionware",
]);
const LEGACY_SKILL_COLUMN_ORDER = [
  ["awarenessSkills", "rangedweaponSkills"],
  ["controlSkills", "socialSkills"],
  ["bodySkills", "fightingSkills", "performanceSkills"],
  ["educationSkills"],
  ["techniqueSkills"],
];
const TEST_SKILL_GROUPS = [
  {
    id: "awareness",
    label: "CPR.characterSheetND.skillDomain.awareness",
    categories: ["awarenessSkills"],
  },
  {
    id: "movement",
    label: "CPR.characterSheetND.skillDomain.movement",
    categories: ["bodySkills", "controlSkills"],
  },
  {
    id: "combat",
    label: "CPR.characterSheetND.skillDomain.combat",
    categories: ["fightingSkills", "rangedweaponSkills"],
  },
  {
    id: "social",
    label: "CPR.characterSheetND.skillDomain.social",
    categories: ["socialSkills", "performanceSkills"],
  },
  {
    id: "knowledge",
    label: "CPR.characterSheetND.skillDomain.knowledge",
    categories: ["educationSkills"],
  },
  {
    id: "technical",
    label: "CPR.characterSheetND.skillDomain.technical",
    categories: ["techniqueSkills"],
  },
];
const TEST_SKILL_COLUMN_ORDER = [
  ["awareness", "combat"],
  ["movement"],
  ["social"],
  ["knowledge"],
  ["technical"],
];
const INVENTORY_CATEGORY_LABELS = {
  weapon: "CPR.characterSheetND.inventory.category.weapon",
  ammo: "CPR.characterSheetND.inventory.category.ammo",
  armor: "CPR.characterSheetND.inventory.category.armor",
  cyberware: "CPR.characterSheetND.inventory.category.cyberware",
  drug: "CPR.characterSheetND.inventory.category.drug",
  gear: "CPR.characterSheetND.inventory.category.gear",
  clothing: "CPR.characterSheetND.inventory.category.clothing",
  vehicle: "CPR.characterSheetND.inventory.category.vehicle",
  cyberdeck: "CPR.characterSheetND.inventory.category.cyberdeck",
  program: "CPR.characterSheetND.inventory.category.program",
  itemUpgrade: "CPR.characterSheetND.inventory.category.itemUpgrade",
  netarch: "CPR.characterSheetND.inventory.category.netArchitecture",
};
const EQUIP_STATE_LABELS = {
  carried: "CPR.characterSheetND.inventory.equipState.carried",
  equipped: "CPR.characterSheetND.inventory.equipState.equipped",
  owned: "CPR.characterSheetND.inventory.equipState.owned",
};
const LIFEPATH_GROUPS = [
  { id: "origin", label: "CPR.characterSheetND.dossier.file01" },
  { id: "motives", label: "CPR.characterSheetND.dossier.file02" },
  { id: "family", label: "CPR.characterSheetND.dossier.file03" },
  { id: "role", label: "CPR.characterSheetND.dossier.file04" },
];
const TEMPLATE = "systems/cyberpunk-red-core/templates/actor/cpr-character-sheet-nd.hbs";
const WOUND_TEMPLATE = "systems/cyberpunk-red-core/templates/actor/cpr-character-sheet-nd-critical-wounds.hbs";
const LEGACY_WEAPON_ORDER_SCOPE = "cpr-sheet-themes";
const INVENTORY_TYPES = Object.keys(CPR.inventoryCategories);
const LOADOUT_TYPES = new Set(["weapon", "armor", "drug"]);
const LIFEPATH_POSTERS_FLAG = "lifepathPosters";
const LIFEPATH_TRACE_HEADERS_FLAG = "lifepathTraceHeaders";
const SOLO_AWARENESS_ABILITIES = [
  ["damageDeflection", "CPR.global.role.solo.ability.damageDeflection"],
  ["fumbleRecovery", "CPR.global.role.solo.ability.fumbleRecovery"],
  ["initiativeReaction", "CPR.global.role.solo.ability.initiativeReaction"],
  ["precisionAttack", "CPR.global.role.solo.ability.precisionAttack"],
  ["spotWeakness", "CPR.global.role.solo.ability.spotWeakness"],
  ["threatDetection", "CPR.global.role.solo.ability.threatDetection"],
];
const CUSTOM_NETWORK_BLOCKS_FLAG = "customNetworkBlocks";
const DOSSIER_PORTRAIT_FLAG = "dossierPortrait";
const DOSSIER_RULER_HEIGHT_FLAG = "dossierRulerHeight";
const INVENTORY_MENU_ICON_PATHS = {
  carried: "M4 8h16v12H4zM8 8V5h8v3",
  chevron: "m9 18 6-6-6-6",
  cyberware: "M8 3v4m8-4v4m0 10v4m-8-4v4M3 8h4m10 0h4m-18 8h4m10 0h4M7 7h10v10H7z",
  delete: "M4 7h16M9 7V4h6v3m-9 0 1 14h10l1-14M10 11v6m4-6v6",
  edit: "M4 16.5V20h3.5L19 8.5 15.5 5 4 16.5zM13.5 7l3.5 3.5",
  equipped: "M5 12l4 4L19 6",
  favorite: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3z",
  generic: "M5 12h.01M12 12h.01M19 12h.01",
  install: "M12 4v11m-4-4 4 4 4-4M5 20h14",
  owned: "M4 5h16v14H4zM8 9h8m-8 4h8",
  programs: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  reload: "M20 11a8 8 0 0 0-14-5L4 8m0-4v4h4m-4 5a8 8 0 0 0 14 5l2-2m0 4v-4h-4",
  repair: "m14 6 4-3 3 3-3 4-3-1-7 7a2 2 0 0 1-3-3l7-7-1-3z",
  split: "M5 5l7 7-7 7m7-7h7m-4-4 4 4-4 4",
  swap: "M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4",
  snort: "M7 17a4 4 0 0 1 0-6l4-4a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0zM9 9l6 6",
};
const INVENTORY_MENU_ICON_NS = "http://www.w3.org/2000/svg";

function createInventoryMenuIcon(name) {
  const svg = document.createElementNS(INVENTORY_MENU_ICON_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("cpr-nd-inventory-menu-icon");

  const path = document.createElementNS(INVENTORY_MENU_ICON_NS, "path");
  path.setAttribute("d", INVENTORY_MENU_ICON_PATHS[name] ?? INVENTORY_MENU_ICON_PATHS.generic);
  svg.append(path);
  return svg;
}

function getInventoryMenuActionIcon(control) {
  if (control.classList.contains("repair")) return "repair";
  if (control.classList.contains("install-remove-cyberware")) return "cyberware";

  const actionIcons = {
    delete: "delete",
    favorite: "favorite",
    "install-item": "install",
    "manage-programs": "programs",
    "manage-upgrades": "upgrade",
    "reload-ammo": "reload",
    "select-ammo": "swap",
    snort: "snort",
    split: "split",
    "uninstall-item": "install",
  };
  return actionIcons[control.dataset.actionType]
    ?? actionIcons[control.dataset.action]
    ?? "generic";
}

function getSkillView(skill, actor) {
  const rank = Number(skill.system.level) || 0;
  const stat = skill.system.stat;
  const statValue = Number(actor.system.stats[stat]?.value) || 0;
  const total = statValue + rank;

  return {
    id: skill.id,
    document: skill,
    rank,
    categoryLabel: game.i18n.localize(
      SKILL_CATEGORY_LABELS[skill.system.category] ?? skill.system.category
    ),
    statAbbr: STAT_LABELS[stat] ?? stat.toUpperCase(),
    statValue,
    total,
    isPinned: Boolean(skill.system.favorite),
    isMaster: rank >= 6,
    isHigh: total >= 14 || rank >= 6,
  };
}

function plainText(value) {
  return String(value ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function roleLifepathEntries(value) {
  const lines = String(value ?? "")
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/<\/(?:p|li|div|h[1-6])\s*>/gi, "\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const entries = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const separator = line.search(/[?:](?=\s|$)/);
    if (separator >= 0) {
      const question = line.slice(0, separator + 1).trim();
      const inlineAnswer = line.slice(separator + 1).trim();
      entries.push({
        question,
        answer: inlineAnswer || lines[index + 1] || "",
      });
      if (!inlineAnswer && lines[index + 1]) index += 1;
    } else {
      entries.push({ question: "", answer: line });
    }
  }

  return entries.filter(({ question, answer }) => question || answer);
}

function escapeHtml(value) {
  return foundry.utils.escapeHTML(String(value ?? ""));
}

function getWeaponOrder(actor) {
  const coreOrder = actor.getFlag(game.system.id, "weaponOrder")?.ids;
  if (Array.isArray(coreOrder)) return coreOrder;
  return actor.flags[LEGACY_WEAPON_ORDER_SCOPE]?.weaponOrder?.ids;
}

function getInventoryCategoryOrder(actor, category, inventoryOrder = actor.getFlag(game.system.id, "inventoryOrder")) {
  const ids = category === "weapon"
    ? getWeaponOrder(actor)
    : inventoryOrder?.[category]?.ids;
  return Array.isArray(ids) ? ids : [];
}

function sortInventoryCategoryItems(items, order) {
  const orderIndex = new Map(order.map((id, index) => [id, index]));
  return Array.from(items).sort((a, b) => {
    const indexA = orderIndex.get(a.id) ?? Number.MAX_SAFE_INTEGER;
    const indexB = orderIndex.get(b.id) ?? Number.MAX_SAFE_INTEGER;
    return indexA - indexB || a.name.localeCompare(b.name);
  });
}

function normalizeRoleAbility(value) {
  return String(value ?? "").toLocaleLowerCase().replace(/[^a-z0-9]/g, "");
}

export default class CPRCharacterActorSheetND extends CPRCharacterActorSheetV2 {
  static IS_ND_2077 = false;

  static DEFAULT_OPTIONS = {
    ...CPRCharacterActorSheetV2.DEFAULT_OPTIONS,
    classes: [...CPRCharacterActorSheetV2.DEFAULT_OPTIONS.classes, "cpr-sheet-nd"],
    position: { ...CPRCharacterActorSheetV2.DEFAULT_OPTIONS.position, width: 1200, height: 900 },
    window: { ...CPRCharacterActorSheetV2.DEFAULT_OPTIONS.window, icon: "fa-solid fa-skull" },
  };

  get title() {
    return `CHARACTER // ${this.document.name}`;
  }

  static PARTS = {
    sheet: { template: TEMPLATE },
  };

  static TABS = {
    primary: {
      tabs: [{ id: "dashboard" }, { id: "dossier" }, { id: "inventory" }],
      initial: "dashboard",
    },
  };

  async _preRender(context, options) {
    if (this.element) {
      const skills = this.element.querySelector(".cpr-nd-skill-groups");
      this._ndSkillsUiState = {
        isOpen: this.element.classList.contains("cpr-nd-skills-open"),
        scrollTop: skills?.scrollTop ?? 0,
      };
    }
    await super._preRender(context, options);
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.document;
    const isND2077 = this.constructor.IS_ND_2077 === true;
    const handCount = actor.getHands();
    const usedHands = Math.max(0, handCount - actor.getFreeHands());
    const stats = STAT_ORDER
      .filter((key) => actor.system.stats[key])
      .map((key) => ({
        key,
        label: STAT_LABELS[key],
        value: actor.system.stats[key].value,
        max: actor.system.stats[key].max ?? actor.system.stats[key].value,
      }));
    const skills = Array.from(actor.itemTypes.skill ?? []);
    const skillLayout = game.settings.get(game.system.id, "ndSkillLayout");
    if (skillLayout !== "legacy" && skillLayout !== "test") {
      throw new Error(`Unknown ND skill layout: ${skillLayout}`);
    }
    const skillGroups = skillLayout === "test"
      ? TEST_SKILL_GROUPS.map(({ id, label, categories }) => ({
        category: id,
        label: game.i18n.localize(label),
        skills: skills
          .filter((skill) => categories.includes(skill.system.category))
          .sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" })),
      })).filter((group) => group.skills.length)
      : Object.entries(CPR.skillCategories).map(([category]) => ({
        category,
        label: game.i18n.localize(SKILL_CATEGORY_LABELS[category] ?? category),
        skills: skills.filter((skill) => skill.system.category === category),
      })).filter((group) => group.skills.length);
    const skillColumnOrder = skillLayout === "test"
      ? TEST_SKILL_COLUMN_ORDER
      : LEGACY_SKILL_COLUMN_ORDER;
    const skillColumns = skillColumnOrder.map((categories) =>
      categories.map((category) => skillGroups.find((group) => group.category === category)).filter(Boolean)
    );
    const savedWeaponOrder = getWeaponOrder(actor);
    const weaponOrder = Array.isArray(savedWeaponOrder) ? savedWeaponOrder : [];
    const weaponOrderIndex = new Map(weaponOrder.map((id, index) => [id, index]));
    const weapons = Array.from(actor.itemTypes.weapon ?? [])
      .filter((weapon) => weapon.system.equipped === "equipped")
      .sort((a, b) => {
        const indexA = weaponOrderIndex.get(a.id) ?? Number.MAX_SAFE_INTEGER;
        const indexB = weaponOrderIndex.get(b.id) ?? Number.MAX_SAFE_INTEGER;
        return indexA - indexB;
      });
    let nextWeaponSlot = 1;
    const weaponCards = weapons.map((weapon) => {
      const handsRequired = Math.max(0, Number(actor.getRequiredWeaponHands(weapon)) || 0);
      const slotLabel = handsRequired > 0
        ? Array.from(
          { length: handsRequired },
          (_, index) => nextWeaponSlot + index
        ).join("+")
        : "CYBER";
      nextWeaponSlot += handsRequired;
      return {
        id: weapon.id,
        name: weapon.name,
        system: weapon.system,
        slotLabel,
        isAimed: actor.getFlag(game.system.id, `firetype-${weapon.id}`) === "aimed",
      };
    });
    const displayedWeapons = isND2077 ? weaponCards : weaponCards.slice(0, 3);
    const armorItems = Array.from(actor.itemTypes.armor ?? []);
    const armorStats = new Map(await Promise.all(armorItems.map(async (item) => {
      const [headMax, headCurrent, bodyMax, bodyCurrent] = await Promise.all([
        item.system.isHeadLocation ? item.getArmorSP("head") : 0,
        item.system.isHeadLocation ? item.getArmorSP("head", true) : 0,
        item.system.isBodyLocation ? item.getArmorSP("body") : 0,
        item.system.isBodyLocation ? item.getArmorSP("body", true) : 0,
      ]);
      return [item.id, { headMax, headCurrent, bodyMax, bodyCurrent }];
    })));
    const armor = armorItems
      .filter((item) => item.system.equipped === "equipped")
      .map((item) => ({
        id: item.id,
        name: item.name,
        system: item.system,
        ...armorStats.get(item.id),
      }));
    const roles = Array.from(actor.itemTypes.role ?? []);
    const role = roles
      .find((item) => item.system.mainRoleAbility === actor.system.roleInfo.activeRole)
      ?? roles[0]
      ?? null;
    const roleCards = roles.map((item) => {
      const mainAbility = item.system.mainRoleAbility;
      const isSolo = [
        "combatAwareness",
        game.i18n.localize("CPR.global.role.solo.ability.combatAwareness"),
      ].some((name) => normalizeRoleAbility(name) === normalizeRoleAbility(mainAbility));
      const abilities = Array.from(item.system.abilities ?? []);
      const soloAbilities = SOLO_AWARENESS_ABILITIES.map(([key, labelKey]) => {
        const label = game.i18n.localize(labelKey);
        const ability = abilities.find((candidate) => (
          normalizeRoleAbility(candidate.name) === normalizeRoleAbility(key)
          || normalizeRoleAbility(candidate.name) === normalizeRoleAbility(label)
        ));
        return {
          key,
          label,
          available: Boolean(ability),
          rank: ability?.rank,
        };
      });
      return {
        id: item.id,
        item,
        isCurrent: mainAbility === actor.system.roleInfo.activeRole,
        isSolo,
        isNetrunner: normalizeRoleAbility(mainAbility) === "interface"
          || normalizeRoleAbility(mainAbility) === normalizeRoleAbility(
            game.i18n.localize("CPR.global.role.netrunner.ability.interface")
          ),
        rank: item.system.rank,
        soloAbilities,
        soloAllocationAvailable: soloAbilities.some(({ available }) => available),
      };
    });
    const equippedArmor = armor;
    const armorById = new Map(equippedArmor.map((item) => [item.id, item]));
    const findTrackedArmor = (location) => {
      const locationKey = location === "head" ? "Head" : "Body";
      const trackedId = actor.system.externalData?.[`currentArmor${locationKey}`]?.id;
      return armorById.get(trackedId)
        ?? equippedArmor.find((item) => item.system[`is${location === "head" ? "Head" : "Body"}Location`])
        ?? null;
    };
    const headArmor = findTrackedArmor("head");
    const bodyArmor = findTrackedArmor("body");
    const armorDisplay = {
      head: headArmor,
      body: bodyArmor,
      hasArmor: Boolean(headArmor || bodyArmor),
      isDual: Boolean(headArmor && bodyArmor && headArmor.id === bodyArmor.id),
    };
    const deathSavePenalty = Number(actor.system.derivedStats.deathSave.value) || 0;
    const deathSaveBody = Number(actor.system.stats.body.value) || 0;
    const woundState = actor.system.derivedStats.currentWoundState;
    const woundStateClass = ({
      notWounded: "is-not-wounded",
      seriouslyWounded: "is-seriously-wounded",
      lightlyWounded: "is-lightly-wounded",
      mortallyWounded: "is-mortally-wounded",
    })[woundState] ?? "is-not-wounded";
    const luck = actor.system.stats.luck;
    const luckMax = Math.max(0, Math.floor(Number(luck.max ?? luck.value) || 0));
    const luckValue = Number(luck.value) || 0;
    const luckSegments = Array.from({ length: luckMax }, (_, index) => ({
      value: index + 1,
      filled: index + 1 <= luckValue,
    }));
    const empathy = actor.system.stats.emp;
    const empathyMax = Math.min(99, Math.max(0, Math.floor(Number(empathy.max) || 0)));
    const empathyValue = Number(empathy.value) || 0;
    const empathySegments = Array.from({ length: empathyMax }, (_, index) => ({
      value: index + 1,
      filled: index + 1 <= empathyValue,
    }));
    const lifepathPosters = actor.getFlag(game.system.id, LIFEPATH_POSTERS_FLAG);
    const lifepathPosterMap = lifepathPosters && typeof lifepathPosters === "object"
      ? lifepathPosters
      : {};
    const lifepathTraceHeaders = actor.getFlag(game.system.id, LIFEPATH_TRACE_HEADERS_FLAG);
    const lifepathTraceHeaderMap = lifepathTraceHeaders && typeof lifepathTraceHeaders === "object"
      ? lifepathTraceHeaders
      : {};
    const lifePathFields = LIFEPATH_FIELDS.map(({ id, label, group }) => {
      const rawValue = actor.system.lifepath?.[id];
      return {
        id,
        group,
        label: game.i18n.localize(label),
        value: plainText(rawValue),
        roleEntries: id === "roleLifepath" ? roleLifepathEntries(rawValue) : [],
        header: typeof lifepathTraceHeaderMap[id] === "string" && lifepathTraceHeaderMap[id].trim()
          ? lifepathTraceHeaderMap[id]
          : `NIGHT CITY // ${group.toUpperCase()}`,
      };
    });
    const storedRulerHeight = Number(actor.getFlag(game.system.id, DOSSIER_RULER_HEIGHT_FLAG));
    const dossierRulerHeight = Number.isInteger(storedRulerHeight)
      && storedRulerHeight >= 100
      && storedRulerHeight <= 260
      ? storedRulerHeight
      : 200;
    const dossierRulerTicks = Array.from(
      { length: 7 },
      (_, index) => dossierRulerHeight - index * 10
    );
    const availableLifePathIds = new Set(lifePathFields.map(({ id }) => id));
    const lifePathLabels = new Map(lifePathFields.map(({ id, label }) => [id, label]));
    const pinnedLifepath = Array.isArray(actor.getFlag(game.system.id, "pinnedLifepath"))
      ? actor.getFlag(game.system.id, "pinnedLifepath")
        .filter((pin) => (
          pin
          && availableLifePathIds.has(pin.id)
          && typeof pin.label === "string"
          && typeof pin.value === "string"
        ))
        .filter((pin, index, pins) => pins.findIndex((other) => other.id === pin.id) === index)
        .map((pin) => ({ ...pin, label: lifePathLabels.get(pin.id) }))
        .slice(0, isND2077 ? 4 : 3)
      : [];
    const pinnedLifePathIds = new Set(pinnedLifepath.map(({ id }) => id));
    const lifePathModules = LIFEPATH_GROUPS.map(({ id, label }) => ({
      id,
      label: game.i18n.localize(label),
      fields: lifePathFields
        .filter((field) => field.group === id)
        .map((field) => ({
          ...field,
          isPinned: pinnedLifePathIds.has(field.id),
          poster: typeof lifepathPosterMap[field.id] === "string"
            ? lifepathPosterMap[field.id]
            : "",
        })),
    }));
    const customNetworkBlocks = Array.isArray(
      actor.getFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG)
    )
      ? actor.getFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG)
        .filter((block) => (
          block
          && typeof block.id === "string"
          && typeof block.title === "string"
        ))
        .map((block) => ({
          id: block.id,
          title: block.title,
          text: typeof block.text === "string" ? block.text : "",
          poster: typeof block.poster === "string" ? block.poster : "",
          header: typeof block.header === "string" && block.header.trim()
            ? block.header
            : "CUSTOM // TRACE",
        }))
      : [];
    const pinnedLifepathSlots = pinnedLifepath.length
      ? pinnedLifepath.map((pin) => ({ ...pin, isEmpty: false }))
      : [{ isEmpty: true }];
    const inventoryOrder = actor.getFlag(game.system.id, "inventoryOrder");
    const inventoryDocuments = INVENTORY_TYPES.flatMap((type) => {
      const categoryItems = Array.from(actor.itemTypes[type] ?? [])
        .filter((item) => item.type !== "cyberware" || !item.system.isInstalled);
      return sortInventoryCategoryItems(
        categoryItems,
        getInventoryCategoryOrder(actor, type, inventoryOrder)
      );
    });
    const inventoryRows = inventoryDocuments.map((item) => {
      const typeLabel = game.i18n.localize(INVENTORY_CATEGORY_LABELS[item.type] ?? item.type);
      const amount = item.system.amount;
      const equipLabel = EQUIP_STATE_LABELS[item.system.equipped];
      const armorValues = armorStats.get(item.id) ?? {
        headCurrent: 0,
        headMax: 0,
        bodyCurrent: 0,
        bodyMax: 0,
      };
      return {
        item,
        category: item.type,
        draggable: true,
        searchableText: `${item.name} ${typeLabel}`.toLocaleLowerCase(game.i18n.lang),
        hasAmount: typeof amount === "number",
        typeLabel,
        equipLabel: equipLabel ? game.i18n.localize(equipLabel) : "",
        ammoPercent: item.system.magazine?.max > 0
          ? Math.round((item.system.magazine.value / item.system.magazine.max) * 100)
          : 0,
        ...armorValues,
      };
    });
    const loadoutGroups = ["weapon", "armor", "drug"].map((category) => ({
      category,
      label: game.i18n.localize(INVENTORY_CATEGORY_LABELS[category]),
      rows: inventoryRows.filter((row) => row.category === category),
    }));
    const backpackGroups = INVENTORY_TYPES
      .filter((category) => !LOADOUT_TYPES.has(category))
      .map((category) => ({
        category,
        label: game.i18n.localize(INVENTORY_CATEGORY_LABELS[category] ?? category),
        rows: inventoryRows.filter((row) => row.category === category),
      }))
      .filter((group) => group.rows.length > 0);
    const backpackItemCount = backpackGroups.reduce((count, group) => count + group.rows.length, 0);
    const loadoutItemCount = loadoutGroups.reduce((count, group) => count + group.rows.length, 0);
    const pinnedItems = inventoryDocuments.filter((item) => item.system.favorite);
    const cyberware = Array.from(actor.itemTypes.cyberware ?? []).filter((item) => (
      item.system.isInstalledInActor
      && !CYBERWARE_SLOT_FOUNDATION_TYPES.has(item.system.type)
    ));
    const pinnedCyberwareCount = cyberware.filter((item) => item.system.favorite).length;
    const criticalInjuries = Array.from(actor.itemTypes.criticalInjury ?? []);

    return {
      ...context,
      isNDSheet: true,
      isND2077,
      primaryTabs: isND2077 ? context.tabs : { dashboard: { active: true } },
      actor,
      isEditable: this.isEditable,
      skillLayout,
      handCount,
      usedHands,
      handSlots: Array.from({ length: handCount }, (_, index) => index < usedHands),
      handsOverLimit: usedHands > handCount,
      stats,
      skillColumns: skillColumns.map((column) => column.map((group) => ({
        ...group,
        skills: group.skills.map((skill) => getSkillView(skill, actor)),
      }))),
      pinnedSkills: skills
        .filter((skill) => skill.system.favorite)
        .map((skill) => getSkillView(skill, actor)),
      activeSkillsFilter: this._skillsFilter === "trained" ? "trained" : "all",
      allSkillsFilterActive: this._skillsFilter !== "trained",
      trainedSkillsFilterActive: this._skillsFilter === "trained",
      weapons: displayedWeapons,
      armor,
      loadoutGroups,
      backpackGroups,
      backpackItemCount,
      loadoutItemCount,
      cyberware,
      pinnedCyberwareCount,
      criticalInjuries,
      hasOpenCriticalInjuries: criticalInjuries.length > 0,
      pinnedItems,
      inventoryRows,
      inventorySearch: this._inventorySearch ?? "",
      role,
      roles: roleCards,
      armorDisplay,
      deathSavePenalty,
      deathSaveBody,
      deathSaveThreshold: deathSaveBody - deathSavePenalty,
      woundStateClass,
      lifePathModules,
      lifePathFields: lifePathFields.map((field) => ({
        ...field,
        isPinned: pinnedLifePathIds.has(field.id),
        poster: typeof lifepathPosterMap[field.id] === "string"
          ? lifepathPosterMap[field.id]
          : "",
      })),
      customNetworkBlocks,
      dossierPortrait: actor.getFlag(game.system.id, DOSSIER_PORTRAIT_FLAG) || actor.img,
      dossierPortraitIsCustom: Boolean(actor.getFlag(game.system.id, DOSSIER_PORTRAIT_FLAG)),
      dossierRulerHeight,
      dossierRulerTicks,
      pinnedLifepath,
      pinnedLifepathSlots,
      pinLimit: isND2077 ? 4 : 3,
      luckValue,
      luckMax,
      luckSegments,
      empathySegments,
      lowEmpathy: empathyMax > 0 && empathyValue / empathyMax < 0.5,
      seriouslyWounded: actor.system.derivedStats.hp.value <= Math.ceil(actor.system.derivedStats.hp.max / 2),
      cyberpsychosisWarning: actor.system.derivedStats.humanity.value <= 0,
    };
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    this.element.classList.toggle("cpr-nd-dossier-active", this.tabGroups.primary === "dossier");
    const surface = this.element.querySelector(".cpr-nd-surface");
    if (!surface) throw new Error("Unable to initialize the CPR ND controls.");
    const setAmmoInputWidth = (input) => {
      input.style.width = `${Math.max(1, input.value.length)}ch`;
    };
    surface.querySelectorAll('input[data-cpr-nd-current-value="ammo"]').forEach((input) => {
      if (input instanceof HTMLInputElement) setAmmoInputWidth(input);
    });
    surface.addEventListener("input", (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || input.dataset.cprNdCurrentValue !== "ammo") return;
      setAmmoInputWidth(input);
    });
    surface.addEventListener("change", (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || !input.matches("[data-cpr-nd-current-value]")) return;
      void this.#saveCurrentEquipmentValue(input).catch((error) => {
        input.value = input.defaultValue;
        this.#reportError("Could not update the current armor or ammo value.", error);
      });
    });
    const rulerHeightInput = surface.querySelector("[data-cpr-nd-ruler-height]");
    rulerHeightInput?.addEventListener("change", () => {
      if (!this.isEditable || !(rulerHeightInput instanceof HTMLInputElement)) return;
      if (!rulerHeightInput.checkValidity()) {
        rulerHeightInput.reportValidity();
        return;
      }
      void this.document.setFlag(
        game.system.id,
        DOSSIER_RULER_HEIGHT_FLAG,
        rulerHeightInput.valueAsNumber
      ).catch((error) => this.#reportError("Could not update the character height ruler.", error));
    });
    if (this._ndSkillsUiState) {
      this.element.classList.toggle("cpr-nd-skills-open", this._ndSkillsUiState.isOpen);
      const skills = surface.querySelector(".cpr-nd-skill-groups");
      if (skills) skills.scrollTop = this._ndSkillsUiState.scrollTop;
      this._ndSkillsUiState = undefined;
    }
    if (this.element.classList.contains("cpr-nd-wounds-open")) this.#positionCriticalWoundsDrawer();
    if (this.constructor.IS_ND_2077 === true) this.#updateTargetIndicator();
    if (this.constructor.IS_ND_2077 === true && !this._ndTargetHook) {
      this._ndTargetHook = Hooks.on("targetToken", (user) => {
        if (user?.id === game.user.id) this.#updateTargetIndicator();
      });
    }

    surface.addEventListener("click", (event) => {
      const clickTarget = event.target instanceof Element ? event.target : null;
      const currentValueInput = clickTarget?.closest("input[data-cpr-nd-current-value]");
      if (currentValueInput instanceof HTMLInputElement) {
        currentValueInput.select();
        return;
      }
      const traceMenu = surface.querySelector("[data-cpr-nd-network-context-menu]");
      if (traceMenu && !clickTarget?.closest("[data-cpr-nd-network-context-menu]")) {
        traceMenu.hidden = true;
      }
      const inventoryMenu = surface.querySelector("[data-cpr-nd-inventory-context-menu]");
      if (inventoryMenu && !clickTarget?.closest("[data-cpr-nd-inventory-context-menu]")) {
        inventoryMenu.hidden = true;
      }
      const primaryTab = clickTarget?.closest("[data-action='tab'][data-group='primary']");
      if (primaryTab) {
        this.element.classList.toggle("cpr-nd-dossier-active", primaryTab.dataset.tab === "dossier");
      }
      clickTarget
        ?.closest(".cpr-nd-inventory-item-name .gear-name-toggle")
        ?.blur();
      if (
        this.element.classList.contains("cpr-nd-skills-open")
        && clickTarget
        && !clickTarget.closest(".cpr-nd-skills-drawer, [data-cpr-nd-action='toggle-skills']")
      ) {
        this.element.classList.remove("cpr-nd-skills-open");
      }
      if (
        this.element.classList.contains("cpr-nd-wounds-open")
        && clickTarget
        && !clickTarget.closest(".cpr-nd-wounds-drawer, [data-cpr-nd-action='open-critical-wounds']")
      ) {
        this.element.classList.remove("cpr-nd-wounds-open");
      }

      const empathyBattery = event.target instanceof Element
        ? event.target.closest(".cpr-nd-empathy-content")
        : null;
      const luckScale = event.target instanceof Element
        ? event.target.closest(".cpr-nd-luck-track")
        : null;
      if (empathyBattery || luckScale) {
        event.preventDefault();
        const adjust = empathyBattery
          ? this.#adjustEmpathy(1)
          : this.#adjustLuck(1);
        void adjust.catch((error) => this.#reportError("Could not increase the stat value.", error));
        return;
      }

      const target = event.target instanceof Element ? event.target.closest("[data-cpr-nd-action]") : null;
      if (!target) return;
      event.preventDefault();
      if (["open-ledger", "open-critical-wounds"].includes(target.dataset.cprNdAction) && event.detail > 0) {
        target.blur();
      }
      void this.#handleAction(target, event).catch((error) => this.#reportError("Could not complete the CPR sheet action.", error));
    });

    surface.addEventListener("keydown", (event) => {
      const currentValueInput = event.target instanceof HTMLInputElement
        && event.target.matches("[data-cpr-nd-current-value]")
        ? event.target
        : null;
      if (currentValueInput && event.key === "Enter") {
        event.preventDefault();
        currentValueInput.blur();
        return;
      }
      if (currentValueInput && event.key === "Escape") {
        event.preventDefault();
        currentValueInput.value = currentValueInput.defaultValue;
        currentValueInput.blur();
        return;
      }
      if (event.key !== "Escape") return;
      let menuClosed = false;
      const traceMenu = surface.querySelector("[data-cpr-nd-network-context-menu]");
      if (traceMenu && !traceMenu.hidden) {
        traceMenu.hidden = true;
        menuClosed = true;
      }
      const inventoryMenu = surface.querySelector("[data-cpr-nd-inventory-context-menu]");
      if (inventoryMenu && !inventoryMenu.hidden) {
        inventoryMenu.hidden = true;
        menuClosed = true;
      }
      if (menuClosed) event.preventDefault();
    });

    surface.addEventListener("contextmenu", (event) => {
      const traceCard = event.target instanceof Element
        ? event.target.closest("[data-cpr-nd-trace-type]")
        : null;
      if (traceCard) {
        event.preventDefault();
        event.stopPropagation();
        if (!this.isEditable) return;
        const traceMenu = surface.querySelector("[data-cpr-nd-network-context-menu]");
        if (!traceMenu) throw new Error("Unable to open the Lifepath trace menu.");
        surface.querySelector("[data-cpr-nd-inventory-context-menu]")?.setAttribute("hidden", "");
        traceMenu.dataset.traceType = traceCard.dataset.cprNdTraceType;
        traceMenu.dataset.lifepathId = traceCard.dataset.lifepathId ?? "";
        traceMenu.dataset.networkBlockId = traceCard.dataset.networkBlockId ?? "";
        const removePoster = traceMenu.querySelector("[data-cpr-nd-menu-remove-poster]");
        if (removePoster) {
          removePoster.hidden = !traceCard.querySelector(".cpr-nd-network-poster img");
        }
        traceMenu.hidden = false;
        const bounds = this.element.querySelector(".cpr-nd-dossier").getBoundingClientRect();
        const left = Math.min(
          Math.max(8, event.clientX - bounds.left),
          Math.max(8, bounds.width - traceMenu.offsetWidth - 8)
        );
        const top = Math.min(
          Math.max(8, event.clientY - bounds.top),
          Math.max(8, bounds.height - traceMenu.offsetHeight - 8)
        );
        traceMenu.style.left = `${left}px`;
        traceMenu.style.top = `${top}px`;
        traceMenu.querySelector("button")?.focus({ preventScroll: true });
        return;
      }

      const inventoryRow = event.target instanceof Element
        ? event.target.closest(".cpr-nd-inventory-row.item[data-item-id]")
        : null;
      if (inventoryRow) {
        event.preventDefault();
        event.stopPropagation();
        try {
          this.#showInventoryContextMenu(event, inventoryRow, surface);
        } catch (error) {
          this.#reportError("Could not open the inventory item menu.", error);
        }
        return;
      }

      const skillTarget = event.target instanceof Element
        ? event.target.closest(".cpr-nd-skill-row[data-item-id], [data-cpr-nd-quick-skill][data-item-id]")
        : null;
      if (skillTarget) {
        event.preventDefault();
        event.stopPropagation();
        if (!this.isEditable) return;

        const skill = this.document.items.get(skillTarget.dataset.itemId);
        if (!skill || skill.type !== "skill") {
          this.#reportError("Skill is no longer on this character.", new Error(skillTarget.dataset.itemId));
          return;
        }

        const isQuickCheck = skillTarget.hasAttribute("data-cpr-nd-quick-skill");
        const pinned = isQuickCheck ? false : !skill.system.favorite;
        if (pinned === skill.system.favorite) return;

        void skill.update({ "system.favorite": pinned })
          .catch((error) => this.#reportError("Could not toggle the skill pin.", error));
        return;
      }

      const woundRow = event.target instanceof Element
        ? event.target.closest(".cpr-nd-wound-item[data-item-id]")
        : null;
      if (woundRow) {
        event.preventDefault();
        if (!this.isEditable) return;

        const injury = this.document.items.get(woundRow.dataset.itemId);
        if (!injury || injury.type !== "criticalInjury") {
          this.#reportError("Critical injury is no longer on this character.", new Error(woundRow.dataset.itemId));
          return;
        }

        void this.document.deleteEmbeddedDocuments("Item", [injury.id])
          .then(() => this.#refreshCriticalWoundsDrawer())
          .catch((error) => this.#reportError("Could not remove the critical injury.", error));
        return;
      }

      const empathyBattery = event.target instanceof Element
        ? event.target.closest(".cpr-nd-empathy-content")
        : null;
      const luckScale = event.target instanceof Element
        ? event.target.closest(".cpr-nd-luck-track")
        : null;
      if (!empathyBattery && !luckScale) return;
      event.preventDefault();
      const adjust = empathyBattery
        ? this.#adjustEmpathy(-1)
        : this.#adjustLuck(-1);
      void adjust.catch((error) => this.#reportError("Could not decrease the stat value.", error));
    });

    surface.addEventListener("dragstart", (event) => {
      const inventoryRow = event.target instanceof Element
        ? event.target.closest(".cpr-nd-inventory-row.item[data-item-id]")
        : null;
      if (inventoryRow) {
        this.#startInventoryDrag(event, inventoryRow);
        return;
      }

      const title = event.target instanceof Element
        ? event.target.closest("[data-cpr-nd-weapon-drag]")
        : null;
      if (!title) return;
      if (!this.isEditable) {
        event.preventDefault();
        return;
      }
      this._draggedWeaponId = title.dataset.itemId;
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", title.dataset.itemId);
      title.closest(".cpr-nd-weapon")?.classList.add("is-dragging");
    });

    surface.addEventListener("dragend", (event) => {
      if (!(event.target instanceof Element)) return;
      this._draggedInventoryItemId = null;
      surface.querySelectorAll(".cpr-nd-inventory-row.is-drop-target")
        .forEach((row) => row.classList.remove("is-drop-target"));
      event.target.closest(".cpr-nd-weapon")?.classList.remove("is-dragging");
      surface.querySelectorAll(".cpr-nd-weapon.is-drop-target")
        .forEach((card) => card.classList.remove("is-drop-target"));
      surface.querySelectorAll("[data-equip-drop].cpr-drop-target-active")
        .forEach((target) => target.classList.remove("cpr-drop-target-active"));
      this._draggedWeaponId = null;
    });

    surface.addEventListener("dragover", (event) => {
      const equipTarget = event.target instanceof Element
        ? event.target.closest("[data-equip-drop]")
        : null;
      const draggedItem = this.document.items.get(this._draggedInventoryItemId);
      if (
        draggedItem
        && equipTarget?.dataset.equipDrop === draggedItem.type
        && this.isEditable
      ) {
        surface.querySelectorAll("[data-equip-drop]")
          .forEach((target) => target.classList.toggle("cpr-drop-target-active", target === equipTarget));
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        return;
      }

      surface.querySelectorAll("[data-equip-drop].cpr-drop-target-active")
        .forEach((target) => target.classList.remove("cpr-drop-target-active"));
      const inventoryRow = event.target instanceof Element
        ? event.target.closest(".cpr-nd-inventory-row.item[data-item-id]")
        : null;
      const targetItem = inventoryRow
        ? this.document.items.get(inventoryRow.dataset.itemId)
        : null;
      if (draggedItem && targetItem?.type === draggedItem.type && this.isEditable) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        surface.querySelectorAll(".cpr-nd-inventory-row.is-drop-target")
          .forEach((row) => row.classList.toggle("is-drop-target", row === inventoryRow));
        return;
      }
      surface.querySelectorAll(".cpr-nd-inventory-row.is-drop-target")
        .forEach((row) => row.classList.remove("is-drop-target"));
      if (!this._draggedWeaponId) return;
      const card = event.target instanceof Element
        ? event.target.closest(".cpr-nd-weapon[data-item-id]")
        : null;
      if (!card || !this.isEditable) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      surface.querySelectorAll(".cpr-nd-weapon.is-drop-target")
        .forEach((item) => item.classList.remove("is-drop-target"));
      card.classList.add("is-drop-target");
    });

    surface.addEventListener("drop", (event) => {
      if (this._draggedInventoryItemId) {
        const inventoryRow = event.target instanceof Element
          ? event.target.closest(".cpr-nd-inventory-row.item[data-item-id]")
          : null;
        if (inventoryRow) {
          event.preventDefault();
          event.stopPropagation();
          const draggedItem = this.document.items.get(this._draggedInventoryItemId);
          const targetItem = this.document.items.get(inventoryRow.dataset.itemId);
          const draggedId = this._draggedInventoryItemId;
          this._draggedInventoryItemId = null;
          surface.querySelectorAll(".cpr-nd-inventory-row.is-drop-target")
            .forEach((row) => row.classList.remove("is-drop-target"));
          if (
            draggedItem
            && targetItem
            && draggedItem.type === targetItem.type
            && draggedId !== targetItem.id
            && this.isEditable
          ) {
            void this.#reorderInventoryItems(
              draggedItem,
              targetItem,
              event.clientY,
              inventoryRow
            ).catch((error) => this.#reportError("Could not reorder inventory items.", error));
          }
          return;
        }

        const equipTarget = event.target instanceof Element
          ? event.target.closest("[data-equip-drop]")
          : null;
        if (!equipTarget) return;

        event.preventDefault();
        event.stopPropagation();
        const item = this.document.items.get(this._draggedInventoryItemId);
        this._draggedInventoryItemId = null;
        equipTarget.classList.remove("cpr-drop-target-active");
        if (!item || !this.isEditable || item.type !== equipTarget.dataset.equipDrop) return;
        void this.#equipInventoryItem(item)
          .catch((error) => this.#reportError("Could not equip dragged inventory item.", error));
        return;
      }

      if (!this._draggedWeaponId) return;
      const card = event.target instanceof Element
        ? event.target.closest(".cpr-nd-weapon[data-item-id]")
        : null;
      if (!card || !this.isEditable) return;
      event.preventDefault();
      const draggedId = this._draggedWeaponId;
      const targetId = card.dataset.itemId;
      if (!draggedId || draggedId === targetId) return;
      void this.#reorderWeapons(draggedId, targetId, event.clientY, card)
        .catch((error) => this.#reportError("Could not reorder weapons.", error));
    });

    const inventorySearch = surface.querySelector("[data-cpr-nd-inventory-search]");
    inventorySearch?.addEventListener("input", () => {
      this._inventorySearch = inventorySearch.value;
      this.#filterInventory(surface);
    });
    this.#filterInventory(surface);
    this.#filterSkillsByRank(surface, this._skillsFilter ?? "all");
  }

  _onClose(options) {
    if (this._ndTargetHook) {
      Hooks.off("targetToken", this._ndTargetHook);
      this._ndTargetHook = undefined;
    }
    return super._onClose(options);
  }

  #startInventoryDrag(event, inventoryRow) {
    if (!this.isEditable) {
      event.preventDefault();
      return;
    }
    if (this._draggedInventoryItemId === inventoryRow.dataset.itemId) return;

    const item = this.document.items.get(inventoryRow.dataset.itemId);
    if (!item) throw new Error(`Inventory item ${inventoryRow.dataset.itemId} is no longer on this character.`);
    const tokenId = this.token === null ? null : this.token.id;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData(
      "text/plain",
      JSON.stringify({
        type: "Item",
        uuid: item.uuid,
        system: {
          actorId: this.document.id,
          tokenId,
          data: item,
        },
      })
    );
    this._draggedInventoryItemId = inventoryRow.dataset.itemId;
  }

  _onDragStart(event) {
    const inventoryRow = event.target instanceof Element
      ? event.target.closest(".cpr-nd-inventory-row.item[data-item-id]")
      : null;
    if (inventoryRow) return this.#startInventoryDrag(event, inventoryRow);
    return super._onDragStart(event);
  }

  async _setEquipState(event) {
    const item = this.actor.getOwnedItem(this.constructor._getItemId(event));
    if (
      item?.type !== "weapon"
      || event.currentTarget.dataset.equipState !== "equipped"
      || item.system.equipped === "equipped"
      || this.document.canHoldWeapon(item)
    ) {
      return super._setEquipState(event);
    }

    event.preventDefault();
    event.currentTarget.closest(".gear-equip-menu")?.hidePopover();
    await this.#equipWeapon(item);
  }

  async #equipInventoryItem(item) {
    if (item.system.equipped === "equipped") return;

    if (item.type === "weapon") return this.#equipWeapon(item);

    if (item.type === "armor") {
      if (item.system.isHeadLocation) {
        this.document.updateTrackedArmor("head", item.id);
      } else if (item.system.isBodyLocation) {
        this.document.updateTrackedArmor("body", item.id);
      } else if (item.system.isShield) {
        this.document.updateTrackedArmor("shield", item.id);
      }
    }

    await this.document.updateEmbeddedDocuments("Item", [
      { _id: item.id, "system.equipped": "equipped" },
    ]);
    await this.render({ force: true });
  }

  async #equipWeapon(item) {
    if (!this.isEditable || item.system.equipped === "equipped") return false;

    let replacementIds = [];
    if (!this.document.canHoldWeapon(item)) {
      const replacementOptions = this.document.getWeaponReplacementOptions(item);
      if (replacementOptions.length === 0) {
        Rules.lawyer(false, "CPR.messages.warningTooManyHands");
        return false;
      }

      replacementIds = await this.#promptWeaponReplacement(item, replacementOptions);
      if (!replacementIds) return false;

      const activeWeapons = new Map(
        this.document.system.weapons.equipped.map((weapon) => [weapon.id, weapon])
      );
      if (replacementIds.some((id) => !activeWeapons.has(id))) {
        throw new Error("An active weapon changed while the replacement dialog was open.");
      }

      if (!this.document.canHoldWeapon(item, replacementIds)) {
        throw new Error("The selected weapons do not free enough hands for this weapon.");
      }
    }

    const updates = replacementIds.map((id) => ({
      _id: id,
      "system.equipped": "carried",
    }));
    updates.push({ _id: item.id, "system.equipped": "equipped" });
    await this.document.updateEmbeddedDocuments("Item", updates);
    await this.render({ force: true });
    return true;
  }

  #promptNetworkBlock(block = null) {
    const title = block?.title ?? "";
    const text = block?.text ?? "";
    const content = `
      <section class="cpr-nd-network-block-editor">
        <label>
          <span>${escapeHtml(game.i18n.localize("CPR.characterSheetND.dossier.blockTitle"))}</span>
          <input type="text" name="title" value="${escapeHtml(title)}" maxlength="120">
        </label>
        <label>
          <span>${escapeHtml(game.i18n.localize("CPR.characterSheetND.dossier.blockText"))}</span>
          <textarea name="text" rows="8">${escapeHtml(text)}</textarea>
        </label>
      </section>`;
    return new Promise((resolve) => {
      let settled = false;
      const finish = (value) => {
        if (settled) return;
        settled = true;
        resolve(value);
      };
      new foundry.applications.api.DialogV2({
        window: {
          title: game.i18n.localize(
            block
              ? "CPR.characterSheetND.dossier.editBlock"
              : "CPR.characterSheetND.dossier.addBlock"
          ),
        },
        classes: ["cpr-nd-network-block-dialog", "cpr-nd-dialog"],
        content,
        buttons: [
          {
            action: "save",
            label: game.i18n.localize("CPR.characterSheetND.dossier.saveBlock"),
            default: true,
            callback: (event, button) => finish({
              title: button.form?.elements.title?.value?.trim() ?? "",
              text: button.form?.elements.text?.value?.trim() ?? "",
            }),
          },
          {
            action: "cancel",
            label: game.i18n.localize("CPR.characterSheetND.dossier.cancelBlock"),
            callback: () => finish(null),
          },
        ],
        close: () => {
          finish(null);
        },
      }).render(true);
    });
  }

  #promptTraceValue({ titleKey, labelKey, value, multiline = false }) {
    const label = escapeHtml(game.i18n.localize(labelKey));
    const input = multiline
      ? `<textarea name="value" rows="8">${escapeHtml(value)}</textarea>`
      : `<input type="text" name="value" value="${escapeHtml(value)}" maxlength="80">`;
    const content = `
      <section class="cpr-nd-network-block-editor">
        <label>
          <span>${label}</span>
          ${input}
        </label>
      </section>`;
    return new Promise((resolve) => {
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        resolve(result);
      };
      new foundry.applications.api.DialogV2({
        window: { title: game.i18n.localize(titleKey) },
        classes: ["cpr-nd-network-block-dialog", "cpr-nd-dialog"],
        content,
        buttons: [
          {
            action: "save",
            label: game.i18n.localize("CPR.characterSheetND.dossier.saveBlock"),
            default: true,
            callback: (event, button) => {
              const result = button.form?.elements.value?.value ?? "";
              finish(multiline ? result : result.trim());
            },
          },
          {
            action: "cancel",
            label: game.i18n.localize("CPR.characterSheetND.dossier.cancelBlock"),
            callback: () => finish(null),
          },
        ],
        close: () => finish(null),
      }).render(true);
    });
  }

  #pickLifepathPoster(lifepathId) {
    if (!this.isEditable || !LIFEPATH_FIELDS.some(({ id }) => id === lifepathId)) return;
    const storedPosters = this.document.getFlag(game.system.id, LIFEPATH_POSTERS_FLAG);
    const posters = storedPosters && typeof storedPosters === "object"
      ? foundry.utils.deepClone(storedPosters)
      : {};
    new foundry.applications.apps.FilePicker.implementation({
      type: "image",
      current: posters[lifepathId] ?? "",
      callback: async (path) => {
        if (path) posters[lifepathId] = path;
        else delete posters[lifepathId];
        try {
          await this.document.setFlag(game.system.id, LIFEPATH_POSTERS_FLAG, posters);
        } catch (error) {
          this.#reportError("Could not update the Lifepath trace poster.", error);
        }
      },
    }).render(true);
  }

  #pickCustomTracePoster(blockId) {
    if (!this.isEditable) return;
    const storedBlocks = this.document.getFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG);
    const blocks = Array.isArray(storedBlocks) ? foundry.utils.deepClone(storedBlocks) : [];
    const block = blocks.find((entry) => entry && entry.id === blockId);
    if (!block) throw new Error(`Trace ${blockId} is no longer on this character.`);
    new foundry.applications.apps.FilePicker.implementation({
      type: "image",
      current: block.poster ?? "",
      callback: async (path) => {
        block.poster = path ?? "";
        try {
          await this.document.setFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG, blocks);
        } catch (error) {
          this.#reportError("Could not update the custom trace poster.", error);
        }
      },
    }).render(true);
  }

  #promptWeaponReplacement(weapon, replacementOptions) {
    const options = replacementOptions.map(({ weapons }) => weapons.map((item) => item.id));
    const choices = replacementOptions.map(({ weapons, handsFreed }, index) => {
      const names = weapons.map((item) => item.name).join(", ");
      const handsLabel = game.i18n.format("CPR.characterSheetND.weaponReplaceHands", {
        hands: handsFreed,
      });
      return `<button type="button" class="cpr-nd-weapon-replacement-option${index === 0 ? " is-selected" : ""}" role="radio" aria-checked="${index === 0}" data-weapon-replacement="${index}"><span class="cpr-nd-weapon-replacement-name">${escapeHtml(names)}</span><span class="cpr-nd-weapon-replacement-hands">${escapeHtml(handsLabel)}</span></button>`;
    }).join("");
    const instructions = game.i18n.localize("CPR.characterSheetND.weaponReplaceInstructions");
    const prompt = game.i18n.localize("CPR.characterSheetND.weaponReplacePrompt");
    const content = `<section class="cpr-nd-weapon-replacement-content"><div class="cpr-nd-weapon-replacement-alert"><span class="cpr-nd-weapon-replacement-kicker">${escapeHtml(prompt)}</span><strong>${escapeHtml(weapon.name)}</strong></div><p class="cpr-nd-weapon-replacement-instructions">${escapeHtml(instructions)}</p><fieldset class="cpr-nd-weapon-replacement-options" role="radiogroup" aria-label="${escapeHtml(instructions)}">${choices}</fieldset></section>`;
    let settled = false;
    return new Promise((resolve, reject) => {
      const finish = (value) => {
        if (settled) return;
        settled = true;
        resolve(value);
      };
      const dialog = new foundry.applications.api.DialogV2({
        window: { title: game.i18n.localize("CPR.characterSheetND.weaponReplaceTitle") },
        classes: ["cpr-nd-weapon-replacement-dialog", "cpr-nd-dialog"],
        content,
        buttons: [
          {
            action: "replace",
            label: game.i18n.localize("CPR.characterSheetND.weaponReplaceConfirm"),
            default: true,
            callback: (event, button) => {
              const selected = Number(
                button.form
                  ?.querySelector('[data-weapon-replacement][aria-checked="true"]')
                  ?.dataset.weaponReplacement
              );
              return Number.isInteger(selected) ? options[selected] ?? null : null;
            },
          },
          {
            action: "cancel",
            label: game.i18n.localize("CPR.characterSheetND.weaponReplaceCancel"),
            callback: () => null,
          },
        ],
        // A button without a usable result resolves with its action name instead.
        submit: (result) => finish(Array.isArray(result) ? result : null),
      });
      dialog.addEventListener("close", () => finish(null), { once: true });
      dialog.render({ force: true }).then(() => {
        const choiceButtons = dialog.element.querySelectorAll("[data-weapon-replacement]");
        for (const choice of choiceButtons) {
          choice.addEventListener("click", () => {
            for (const other of choiceButtons) {
              other.setAttribute("aria-checked", String(other === choice));
              other.classList.toggle("is-selected", other === choice);
            }
          });
        }
      }).catch(reject);
    });
  }

  #filterInventory(surface = this.element) {
    const search = surface.querySelector("[data-cpr-nd-inventory-search]");
    const query = (search?.value ?? this._inventorySearch ?? "").trim().toLocaleLowerCase(game.i18n.lang);
    const filter = this._inventoryFilter ?? "all";
    const rows = surface.querySelectorAll(".cpr-nd-backpack .cpr-nd-inventory-row");
    for (const row of rows) {
      row.hidden = (filter !== "all" && row.dataset.filterCategory !== filter)
        || (query !== "" && !(row.dataset.searchableText ?? "").includes(query));
    }
    for (const button of surface.querySelectorAll("[data-inventory-filter]")) {
      const selected = button.dataset.inventoryFilter === filter;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
    for (const group of surface.querySelectorAll("[data-inventory-group]")) {
      group.hidden = !group.querySelector(".cpr-nd-inventory-row:not([hidden])");
    }
    const count = surface.querySelector("[data-cpr-nd-inventory-count]");
    if (count) count.textContent = `${Array.from(rows).filter((row) => !row.hidden).length} ITEMS`;
  }

  #showInventoryContextMenu(event, row, surface) {
    const item = this.document.items.get(row.dataset.itemId);
    if (!item) throw new Error(`Inventory item ${row.dataset.itemId} is no longer on this character.`);
    const menu = surface.querySelector("[data-cpr-nd-inventory-context-menu]");
    if (!menu) throw new Error("Unable to open the inventory item menu.");

    const actions = [];
    menu.replaceChildren();
    menu.setAttribute("aria-label", `${item.name} actions`);
    this._ndInventoryContextActions = actions;

    const addMenuItem = (label, action, options = {}, parent = menu) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("role", "menuitem");
      button.dataset.cprNdAction = action;
      button.dataset.itemId = item.id;
      button.append(createInventoryMenuIcon(options.icon ?? "generic"));
      const labelElement = document.createElement("span");
      labelElement.textContent = label;
      button.append(labelElement);
      if (options.danger) button.classList.add("is-danger");
      if (options.equipState) {
        button.dataset.equipState = options.equipState;
        button.setAttribute("role", "menuitemradio");
        button.setAttribute("aria-checked", String(item.system.equipped === options.equipState));
      }
      if (options.expands) button.setAttribute("aria-expanded", "false");
      if (options.control) {
        button.dataset.controlIndex = String(actions.push(options.control) - 1);
      }
      parent.append(button);
      return button;
    };

    if (this.isEditable) {
      const editButton = row.querySelector(".item-edit");
      if (editButton) {
        addMenuItem(
          editButton.getAttribute("aria-label") || "EDIT ITEM",
          "inventory-item-control",
          { control: editButton, icon: "edit" }
        );
      }

      if (row.querySelector(".gear-equip-toggle")) {
        const equipmentMenu = document.createElement("div");
        equipmentMenu.className = "cpr-nd-inventory-equip-submenu";
        equipmentMenu.dataset.cprNdInventoryEquipMenu = "";
        equipmentMenu.setAttribute("role", "menu");
        equipmentMenu.hidden = true;
        for (const [state, labelKey] of [
          ["equipped", "CPR.characterSheetND.inventory.equipState.equipped"],
          ["carried", "CPR.characterSheetND.inventory.equipState.carried"],
          ["owned", "CPR.characterSheetND.inventory.equipState.owned"],
        ]) {
          addMenuItem(
            game.i18n.localize(labelKey),
            "inventory-equip-state",
            {
              equipState: state,
              icon: state === "equipped" ? "equipped" : state,
            },
            equipmentMenu
          );
        }
        const currentState = game.i18n.localize(
          EQUIP_STATE_LABELS[item.system.equipped] ?? EQUIP_STATE_LABELS.owned
        );
        const equipmentToggle = addMenuItem(
          `EQUIPMENT STATE: ${currentState}`,
          "toggle-inventory-equip-menu",
          { icon: "equipped", expands: true }
        );
        const chevron = createInventoryMenuIcon("chevron");
        chevron.classList.add("is-trailing-icon");
        equipmentToggle.append(chevron);
        menu.append(equipmentMenu);
      }

      const itemControls = row.querySelectorAll(
        ".cpr-nd-inventory-actions .item-action, "
        + ".cpr-nd-inventory-actions .repair, "
        + ".cpr-nd-inventory-actions .install-remove-cyberware"
      );
      for (const control of itemControls) {
        const actionType = control.dataset.actionType;
        const action = control.dataset.action;
        const isFavorite = actionType === "favorite";
        const label = isFavorite
          ? item.system.favorite ? "UNPIN ITEM" : "PIN ITEM"
          : control.classList.contains("install-remove-cyberware")
            ? game.i18n.localize(
              item.system.isInstalled
                ? "CPR.actorSheets.commonActions.uninstall"
                : "CPR.global.generic.install"
            )
            : control.querySelector("[data-tooltip]")?.getAttribute("data-tooltip")
              ?? control.getAttribute("aria-label")
              ?? actionType
              ?? action;
        if (!label) continue;
        addMenuItem(label, "inventory-item-control", {
          control,
          icon: getInventoryMenuActionIcon(control),
          danger: control.dataset.actionType === "delete",
        });
      }
    }

    menu.hidden = false;
    const positionRoot = menu.offsetParent;
    if (!(positionRoot instanceof HTMLElement)) {
      throw new Error("Unable to determine the inventory menu position.");
    }
    const rootBounds = positionRoot.getBoundingClientRect();
    const scaleX = rootBounds.width > 0 ? positionRoot.offsetWidth / rootBounds.width : 1;
    const scaleY = rootBounds.height > 0 ? positionRoot.offsetHeight / rootBounds.height : 1;
    const rowBounds = row.getBoundingClientRect();
    const clientX = event.clientX || rowBounds.left;
    const clientY = event.clientY || rowBounds.top;
    const left = (clientX - rootBounds.left) * scaleX - positionRoot.clientLeft;
    const top = (clientY - rootBounds.top) * scaleY - positionRoot.clientTop;
    menu.style.left = `${Math.min(
      Math.max(8, left),
      Math.max(8, positionRoot.clientWidth - menu.offsetWidth - 8)
    )}px`;
    menu.style.top = `${Math.min(
      Math.max(8, top),
      Math.max(8, positionRoot.clientHeight - menu.offsetHeight - 8)
    )}px`;
    menu.querySelector("button")?.focus({ preventScroll: true });
  }

  async #reorderWeapons(draggedId, targetId, clientY, targetCard) {
    const weaponIds = Array.from(this.document.itemTypes.weapon ?? [])
      .sort((a, b) => Number(b.system.equipped === "equipped") - Number(a.system.equipped === "equipped"))
      .map((weapon) => weapon.id);
    const storedOrder = getWeaponOrder(this.document);
    const savedOrder = Array.isArray(storedOrder) ? storedOrder : [];
    const orderIndex = new Map(savedOrder.map((id, index) => [id, index]));
    weaponIds.sort((a, b) => {
      const indexA = orderIndex.get(a) ?? Number.MAX_SAFE_INTEGER;
      const indexB = orderIndex.get(b) ?? Number.MAX_SAFE_INTEGER;
      return indexA - indexB;
    });

    const fromIndex = weaponIds.indexOf(draggedId);
    const targetIndex = weaponIds.indexOf(targetId);
    if (fromIndex < 0 || targetIndex < 0) return;

    const [dragged] = weaponIds.splice(fromIndex, 1);
    const insertIndex = weaponIds.indexOf(targetId)
      + (clientY > targetCard.getBoundingClientRect().top + targetCard.offsetHeight / 2 ? 1 : 0);
    weaponIds.splice(insertIndex, 0, dragged);
    await this.document.setFlag(game.system.id, "weaponOrder", { ids: weaponIds });
    await this.render(false);
  }

  async #reorderInventoryItems(draggedItem, targetItem, clientY, targetRow) {
    const category = draggedItem.type;
    const storedOrder = this.document.getFlag(game.system.id, "inventoryOrder");
    const categoryItems = sortInventoryCategoryItems(
      Array.from(this.document.itemTypes[category] ?? [])
        .filter((item) => item.type !== "cyberware" || !item.system.isInstalled),
      getInventoryCategoryOrder(this.document, category, storedOrder)
    );
    const itemIds = categoryItems.map((item) => item.id);
    const fromIndex = itemIds.indexOf(draggedItem.id);
    const targetIndex = itemIds.indexOf(targetItem.id);
    if (fromIndex < 0 || targetIndex < 0) return;

    const [draggedId] = itemIds.splice(fromIndex, 1);
    const targetBounds = targetRow.getBoundingClientRect();
    const insertIndex = itemIds.indexOf(targetItem.id)
      + (clientY > targetBounds.top + targetBounds.height / 2 ? 1 : 0);
    itemIds.splice(insertIndex, 0, draggedId);

    if (category === "weapon") {
      await this.document.setFlag(game.system.id, "weaponOrder", { ids: itemIds });
    } else {
      const inventoryOrder = storedOrder
        && typeof storedOrder === "object"
        && !Array.isArray(storedOrder)
        ? foundry.utils.deepClone(storedOrder)
        : {};
      await this.document.setFlag(game.system.id, "inventoryOrder", {
        ...inventoryOrder,
        [category]: { ids: itemIds },
      });
    }
    await this.render(false);
  }

  async #handleTraceContextAction(target, action) {
    if (!this.isEditable) return;
    const menu = target.closest("[data-cpr-nd-network-context-menu]");
    if (!menu) throw new Error("Trace action is not attached to its context menu.");
    const traceType = menu.dataset.traceType;
    const lifepathId = menu.dataset.lifepathId;
    const blockId = menu.dataset.networkBlockId;
    const lifepathField = LIFEPATH_FIELDS.find(({ id }) => id === lifepathId);
    const storedBlocks = this.document.getFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG);
    const blocks = Array.isArray(storedBlocks) ? foundry.utils.deepClone(storedBlocks) : [];
    const block = blocks.find((entry) => entry && entry.id === blockId);
    if (traceType === "lifepath" && !lifepathField) {
      throw new Error(`Unknown Lifepath trace ${lifepathId}.`);
    }
    if (traceType === "custom" && !block) {
      throw new Error(`Trace ${blockId} is no longer on this character.`);
    }
    if (!["lifepath", "custom"].includes(traceType)) {
      throw new Error(`Unknown trace type ${traceType}.`);
    }

    menu.hidden = true;
    if (action === "trace-change-poster") {
      if (traceType === "lifepath") this.#pickLifepathPoster(lifepathId);
      else this.#pickCustomTracePoster(blockId);
      return;
    }
    if (action === "trace-change-text") {
      const currentText = traceType === "lifepath"
        ? plainText(this.document.system.lifepath?.[lifepathId])
        : block.text ?? "";
      const text = await this.#promptTraceValue({
        titleKey: "CPR.characterSheetND.dossier.traceChangeText",
        labelKey: "CPR.characterSheetND.dossier.traceTextLabel",
        value: currentText,
        multiline: true,
      });
      if (text === null) return;
      if (traceType === "lifepath") {
        await this.document.update({ [`system.lifepath.${lifepathId}`]: text });
      } else {
        block.text = text;
        await this.document.setFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG, blocks);
      }
      return;
    }
    if (action === "trace-change-header") {
      const currentHeader = traceType === "lifepath"
        ? (
          this.document.getFlag(game.system.id, LIFEPATH_TRACE_HEADERS_FLAG)?.[lifepathId]
          ?? `NIGHT CITY // ${lifepathField.group.toUpperCase()}`
        )
        : block.header ?? "CUSTOM // TRACE";
      const header = await this.#promptTraceValue({
        titleKey: "CPR.characterSheetND.dossier.traceChangeHeader",
        labelKey: "CPR.characterSheetND.dossier.traceHeaderLabel",
        value: currentHeader,
      });
      if (header === null) return;
      if (traceType === "lifepath") {
        const storedHeaders = this.document.getFlag(game.system.id, LIFEPATH_TRACE_HEADERS_FLAG);
        const headers = storedHeaders && typeof storedHeaders === "object" && !Array.isArray(storedHeaders)
          ? foundry.utils.deepClone(storedHeaders)
          : {};
        if (header) headers[lifepathId] = header;
        else delete headers[lifepathId];
        if (Object.keys(headers).length) {
          await this.document.setFlag(game.system.id, LIFEPATH_TRACE_HEADERS_FLAG, headers);
        } else {
          await this.document.unsetFlag(game.system.id, LIFEPATH_TRACE_HEADERS_FLAG);
        }
      } else {
        block.header = header || "CUSTOM // TRACE";
        await this.document.setFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG, blocks);
      }
      return;
    }
    if (action === "trace-remove-poster") {
      const archive = this.element.querySelector(".cpr-nd-dossier-archive");
      const archiveScrollTop = archive?.scrollTop ?? 0;
      if (traceType === "lifepath") {
        const storedPosters = this.document.getFlag(game.system.id, LIFEPATH_POSTERS_FLAG);
        const posters = storedPosters && typeof storedPosters === "object" && !Array.isArray(storedPosters)
          ? foundry.utils.deepClone(storedPosters)
          : {};
        delete posters[lifepathId];
        if (Object.keys(posters).length) {
          await this.document.setFlag(game.system.id, LIFEPATH_POSTERS_FLAG, {
            [lifepathId]: new foundry.data.operators.ForcedDeletion(),
          });
        } else {
          await this.document.unsetFlag(game.system.id, LIFEPATH_POSTERS_FLAG);
        }
      } else {
        block.poster = "";
        await this.document.setFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG, blocks);
      }
      await this.render(false);
      const updatedArchive = this.element.querySelector(".cpr-nd-dossier-archive");
      if (updatedArchive) updatedArchive.scrollTop = archiveScrollTop;
      return;
    }
    if (action === "trace-delete") {
      const title = traceType === "lifepath"
        ? game.i18n.localize(lifepathField.label)
        : block.title;
      const isConfirmed = await foundry.applications.api.DialogV2.confirm({
        window: { title: game.i18n.localize("CPR.characterSheetND.dossier.traceDelete") },
        content: `<p>${escapeHtml(game.i18n.format(
          traceType === "lifepath"
            ? "CPR.characterSheetND.dossier.traceDeleteLifepathConfirm"
            : "CPR.characterSheetND.dossier.traceDeleteCustomConfirm",
          { title }
        ))}</p>`,
        yes: { label: game.i18n.localize("CPR.characterSheetND.dossier.traceDelete") },
        no: { label: game.i18n.localize("CPR.characterSheetND.dossier.cancelBlock") },
      });
      if (!isConfirmed) return;
      if (traceType === "custom") {
        await this.document.setFlag(
          game.system.id,
          CUSTOM_NETWORK_BLOCKS_FLAG,
          blocks.filter(({ id: storedId }) => storedId !== blockId)
        );
        return;
      }
      await this.document.update({ [`system.lifepath.${lifepathId}`]: "" });
      const storedPosters = this.document.getFlag(game.system.id, LIFEPATH_POSTERS_FLAG);
      if (storedPosters && typeof storedPosters === "object" && !Array.isArray(storedPosters)) {
        const posters = foundry.utils.deepClone(storedPosters);
        delete posters[lifepathId];
        if (Object.keys(posters).length) {
          await this.document.setFlag(game.system.id, LIFEPATH_POSTERS_FLAG, posters);
        } else {
          await this.document.unsetFlag(game.system.id, LIFEPATH_POSTERS_FLAG);
        }
      }
      const storedHeaders = this.document.getFlag(game.system.id, LIFEPATH_TRACE_HEADERS_FLAG);
      if (storedHeaders && typeof storedHeaders === "object" && !Array.isArray(storedHeaders)) {
        const headers = foundry.utils.deepClone(storedHeaders);
        delete headers[lifepathId];
        if (Object.keys(headers).length) {
          await this.document.setFlag(game.system.id, LIFEPATH_TRACE_HEADERS_FLAG, headers);
        } else {
          await this.document.unsetFlag(game.system.id, LIFEPATH_TRACE_HEADERS_FLAG);
        }
      }
      const pins = this.document.getFlag(game.system.id, "pinnedLifepath");
      if (Array.isArray(pins)) {
        await this.document.setFlag(
          game.system.id,
          "pinnedLifepath",
          pins.filter((pin) => pin?.id !== lifepathId)
        );
      }
    }
  }

  async #handleAction(target, event) {
    const action = target.dataset.cprNdAction;
    const id = target.dataset.itemId;
    if (action !== "toggle-inventory-equip-menu") {
      target.closest("[data-cpr-nd-inventory-context-menu]")?.setAttribute("hidden", "");
    }

    if (action?.startsWith("trace-")) {
      await this.#handleTraceContextAction(target, action);
      return;
    }
    if (action === "edit-lifepath-field") {
      if (!this.isEditable) return;
      const lifepathId = target.dataset.lifepathId;
      const field = LIFEPATH_FIELDS.find(({ id }) => id === lifepathId);
      if (!field) throw new Error(`Unknown Lifepath field ${lifepathId}.`);
      const text = await this.#promptTraceValue({
        titleKey: "CPR.characterSheetND.dossier.traceChangeText",
        labelKey: "CPR.characterSheetND.dossier.traceTextLabel",
        value: plainText(this.document.system.lifepath?.[lifepathId]),
        multiline: true,
      });
      if (text !== null) {
        await this.document.update({ [`system.lifepath.${lifepathId}`]: text });
      }
      return;
    }
    if (action === "change-lifepath-poster") {
      this.#pickLifepathPoster(target.dataset.lifepathId);
      return;
    }
    if (action === "change-network-block-poster") {
      this.#pickCustomTracePoster(target.dataset.networkBlockId);
      return;
    }
    if (action === "inventory-filter") {
      this._inventoryFilter = target.dataset.filter ?? "all";
      this.#filterInventory();
      return;
    }
    if (action === "open-item") {
      const item = this.document.items.get(id);
      if (!item) throw new Error(`Inventory item ${id} is no longer on this character.`);
      await item.sheet.render(true, { editable: this.isEditable });
      return;
    }
    if (action === "toggle-inventory-equip-menu") {
      const submenu = target.nextElementSibling;
      if (!submenu?.matches("[data-cpr-nd-inventory-equip-menu]")) {
        throw new Error("The equipment-state menu is unavailable.");
      }
      submenu.hidden = !submenu.hidden;
      target.setAttribute("aria-expanded", String(!submenu.hidden));
      return;
    }
    if (action === "inventory-item-control") {
      const index = Number(target.dataset.controlIndex);
      const control = this._ndInventoryContextActions?.[index];
      if (!Number.isInteger(index) || !control?.isConnected) {
        throw new Error("The selected inventory action is no longer available.");
      }
      control.click();
      return;
    }
    if (action === "inventory-equip-state") {
      if (!this.isEditable) return;
      const item = this.document.items.get(id);
      const state = target.dataset.equipState;
      if (!item || !["owned", "carried", "equipped"].includes(state)) {
        throw new Error(`Invalid equipment state for inventory item ${id}.`);
      }
      const equipOption = document.createElement("button");
      equipOption.dataset.itemId = item.id;
      equipOption.dataset.itemProp = "system.equipped";
      equipOption.dataset.equipState = state;
      await this._setEquipState({
        currentTarget: equipOption,
        preventDefault() {},
      });
      return;
    }
    if (action === "adjust-armor") {
      if (!this.isEditable) return;
      const location = target.dataset.location;
      const delta = Number(target.dataset.delta);
      if (!["head", "body"].includes(location) || !Number.isInteger(delta) || delta === 0) {
        throw new Error("Invalid armor adjustment.");
      }
      await this.document.ablateArmor(location, delta);
      return;
    }
    if (action === "inventory-use-drug") {
      if (!this.isEditable) return;
      const drug = this.document.items.get(id);
      if (!drug || drug.type !== "drug") throw new Error(`Consumable ${id} is no longer on this character.`);
      await drug.snort();
      await this.document.updateEmbeddedDocuments("Item", [
        { _id: drug.id, system: drug.system.toObject(false) },
      ]);
      return;
    }

    if (action === "portrait") {
      const tokenizer = game.modules.get("tokenizer-2");
      if (tokenizer?.active) {
        if (typeof tokenizer.api?.openEditor !== "function") {
          throw new Error("Tokenizer 2 is active but its editor API is unavailable.");
        }
        await tokenizer.api.openEditor(this.document, this.token);
        return;
      }
      new foundry.applications.apps.FilePicker.implementation({
        type: "image",
        current: this.document.img,
        callback: async (path) => {
          try {
            await this.document.update({ img: path });
          } catch (error) {
            this.#reportError("Could not update the character portrait.", error);
          }
        },
      }).render(true);
      return;
    }
    if (action === "roll-stat") {
      await this.#roll(target, event, "stat", target.dataset.stat);
      return;
    }
    if (action === "roll-death-save") {
      await this.#roll(target, event, "deathsave", target.dataset.rollTitle);
      return;
    }
    if (action === "roll-skill") {
      await this.#roll(target, event, "skill");
      return;
    }
    if (action === "filter-skills") {
      this.#filterSkillsByRank(
        this.element.querySelector(".cpr-nd-surface"),
        target.dataset.filter
      );
      return;
    }
    if (action === "roll-role") {
      await this.#roll(target, event, "roleAbility", target.dataset.rollTitle, "mainRoleAbility");
      return;
    }
    if (action === "roll-weapon") {
      await this.#roll(target, event, "attack");
      return;
    }
    if (action === "roll-damage") {
      await this.#roll(target, event, "damage");
      return;
    }
    if (action === "aim-weapon") {
      if (!this.isEditable) return;
      const flag = `firetype-${id}`;
      if (this.document.getFlag(game.system.id, flag) === "aimed") {
        await this.document.unsetFlag(game.system.id, flag);
      } else {
        await this.document.setFlag(game.system.id, flag, "aimed");
      }
      return;
    }
    if (action === "reload-weapon" || action === "change-ammo") {
      if (!this.isEditable) return;
      const weapon = this.document.items.get(id);
      if (!weapon) throw new Error(`Weapon ${id} is no longer on this character.`);
      await weapon.doAction(this.document, target.attributes);
      await this.document.updateEmbeddedDocuments("Item", [
        { _id: weapon.id, system: weapon.system.toObject(false) },
      ]);
      return;
    }
    if (action === "toggle-skills") {
      this.element.classList.toggle("cpr-nd-skills-open");
      if (this.element.classList.contains("cpr-nd-skills-open")) {
        this.element.classList.remove("cpr-nd-wounds-open");
        this.element.querySelector(".cpr-nd-skills-filter [aria-pressed='true']")
          ?.focus({ preventScroll: true });
      }
      return;
    }
    if (action === "close-skills") {
      this.element.classList.remove("cpr-nd-skills-open");
      return;
    }
    if (action === "open-ledger") {
      await this.showLedger(target.dataset.ledgerProperty);
      return;
    }
    if (action === "roll-critical-injury") {
      await this._rollCriticalInjury();
      return;
    }
    if (action === "open-critical-wounds") {
      const isOpen = this.element.classList.toggle("cpr-nd-wounds-open");
      if (isOpen) {
        this.#positionCriticalWoundsDrawer();
        this.element.classList.remove("cpr-nd-skills-open");
      }
      return;
    }
    if (action === "close-critical-wounds") {
      this.element.classList.remove("cpr-nd-wounds-open");
      return;
    }
    if (action === "open-critical-injury") {
      const injury = this.document.items.get(id);
      if (!injury || injury.type !== "criticalInjury") {
        this.#reportError("Critical injury is no longer on this character.", new Error(id));
        return;
      }
      this.element.classList.remove("cpr-nd-wounds-open");
      await injury.sheet.render(true);
      return;
    }
    if (action === "pin-skill") {
      const skill = this.document.items.get(id);
      if (!skill) throw new Error(`Skill ${id} is no longer on this character.`);
      await skill.update({ "system.favorite": !skill.system.favorite });
      return;
    }
    if (action === "toggle-item-pin") {
      if (!this.isEditable) return;
      const item = this.document.items.get(id);
      if (!item) throw new Error(`Item ${id} is no longer on this character.`);
      await item.update({ "system.favorite": !item.system.favorite });
      return;
    }
    if (action === "dossier-portrait") {
      if (!this.isEditable) return;
      new foundry.applications.apps.FilePicker.implementation({
        type: "image",
        current: this.document.getFlag(game.system.id, DOSSIER_PORTRAIT_FLAG) ?? this.document.img,
        callback: async (path) => {
          if (!path) return;
          await this.document.setFlag(game.system.id, DOSSIER_PORTRAIT_FLAG, path);
        },
      }).render(true);
      return;
    }
    if (action === "reset-dossier-portrait") {
      if (!this.isEditable) return;
      await this.document.unsetFlag(game.system.id, DOSSIER_PORTRAIT_FLAG);
      return;
    }
    if (action === "add-network-block") {
      if (!this.isEditable) return;
      const result = await this.#promptNetworkBlock();
      if (!result?.title) return;
      const blocks = Array.isArray(
        this.document.getFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG)
      )
        ? foundry.utils.deepClone(
          this.document.getFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG)
        )
        : [];
      blocks.push({
        id: foundry.utils.randomID(),
        title: result.title,
        text: result.text,
        poster: "",
        header: "CUSTOM // TRACE",
      });
      await this.document.setFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG, blocks);
      return;
    }
    if (action === "edit-network-block") {
      if (!this.isEditable) return;
      const blockId = target.dataset.networkBlockId;
      const blocks = Array.isArray(
        this.document.getFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG)
      )
        ? foundry.utils.deepClone(
          this.document.getFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG)
        )
        : [];
      const block = blocks.find(({ id: storedId }) => storedId === blockId);
      if (!block) return;
      const result = await this.#promptNetworkBlock(block);
      if (!result) return;
      if (!result.title) {
        ui.notifications?.warn(game.i18n.localize("CPR.characterSheetND.dossier.blockTitleRequired"));
        return;
      }
      block.title = result.title;
      block.text = result.text;
      await this.document.setFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG, blocks);
      return;
    }
    if (action === "delete-network-block") {
      if (!this.isEditable) return;
      const blockId = target.dataset.networkBlockId;
      const blocks = Array.isArray(
        this.document.getFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG)
      )
        ? foundry.utils.deepClone(
          this.document.getFlag(game.system.id, CUSTOM_NETWORK_BLOCKS_FLAG)
        )
        : [];
      const block = blocks.find(({ id: storedId }) => storedId === blockId);
      if (!block) return;
      await foundry.applications.api.DialogV2.confirm({
        window: { title: game.i18n.localize("CPR.characterSheetND.dossier.deleteBlock") },
        content: `<p>${escapeHtml(game.i18n.format("CPR.characterSheetND.dossier.deleteConfirm", { title: block.title }))}</p>`,
        yes: { label: game.i18n.localize("CPR.characterSheetND.dossier.deleteBlock") },
        no: { label: game.i18n.localize("CPR.characterSheetND.dossier.cancelBlock") },
      }).then(async (confirmed) => {
        if (!confirmed) return;
        await this.document.setFlag(
          game.system.id,
          CUSTOM_NETWORK_BLOCKS_FLAG,
          blocks.filter(({ id: storedId }) => storedId !== blockId)
        );
      });
      return;
    }
    if (action === "pin-lifepath") {
      if (!this.isEditable) return;
      const field = LIFEPATH_FIELDS.find((entry) => entry.id === target.dataset.lifepathId);
      if (!field) throw new Error(`Unknown lifepath field ${target.dataset.lifepathId}.`);
      const storedPins = this.document.getFlag(game.system.id, "pinnedLifepath");
      const pins = Array.isArray(storedPins)
        ? storedPins.filter((pin) => (
          pin
          && typeof pin.id === "string"
          && LIFEPATH_FIELDS.some(({ id: fieldId }) => fieldId === pin.id)
          && typeof pin.label === "string"
          && typeof pin.value === "string"
        ))
          .filter((pin, index, validPins) => (
            validPins.findIndex((other) => other.id === pin.id) === index
          ))
        : [];
      const existingIndex = pins.findIndex((pin) => pin.id === field.id);
      if (existingIndex >= 0) {
        pins.splice(existingIndex, 1);
      } else {
        if (pins.length >= (this.constructor.IS_ND_2077 === true ? 4 : 3)) {
          const counter = this.element.querySelector("[data-cpr-nd-pin-counter]");
          if (counter) {
            counter.classList.remove("is-shaking");
            void counter.offsetWidth;
            counter.classList.add("is-shaking");
            counter.addEventListener(
              "animationend",
              () => counter.classList.remove("is-shaking"),
              { once: true }
            );
          }
          return;
        }
        pins.push({
          id: field.id,
          label: game.i18n.localize(field.label),
          value: plainText(this.document.system.lifepath?.[field.id]),
        });
      }
      await this.document.setFlag(game.system.id, "pinnedLifepath", pins);
      return;
    }
    if (action === "ammo-down") {
      if (!this.isEditable) return;
      const weapon = this.document.items.get(id);
      if (!weapon) throw new Error(`Weapon ${id} is no longer on this character.`);
      const current = Number(weapon.system.magazine?.value ?? 0);
      await weapon.update({ "system.magazine.value": Math.max(0, current - 1) });
      return;
    }
    if (action === "ablate-armor") {
      if (!this.isEditable) return;
      await this.document.ablateArmor(target.dataset.location, 1);
    }
  }

  async #saveCurrentEquipmentValue(input) {
    if (!this.isEditable) return;
    const item = this.document.items.get(input.dataset.itemId);
    if (!item) throw new Error(`Equipment item ${input.dataset.itemId} is no longer on this character.`);
    const value = input.valueAsNumber;
    if (!Number.isInteger(value) || value < 0) {
      input.reportValidity();
      return;
    }

    if (input.dataset.cprNdCurrentValue === "ammo") {
      if (item.type !== "weapon") throw new Error(`Item ${item.id} is not a weapon.`);
      const max = Number(item.system.magazine?.max);
      if (!Number.isInteger(max) || max < 0) {
        throw new Error(`Weapon ${item.id} has an invalid magazine capacity.`);
      }
      input.max = String(max);
      if (!input.checkValidity()) {
        input.reportValidity();
        return;
      }
      if (value !== Number(item.system.magazine.value)) {
        await item.update({ "system.magazine.value": value });
      }
      return;
    }

    if (input.dataset.cprNdCurrentValue === "armor") {
      const location = input.dataset.location;
      if (!["head", "body"].includes(location) || item.type !== "armor") {
        throw new Error(`Invalid armor location or item for ${item.id}.`);
      }
      const locationFlag = location === "head" ? "isHeadLocation" : "isBodyLocation";
      if (!item.system[locationFlag]) {
        throw new Error(`Armor ${item.id} does not protect the ${location}.`);
      }
      const max = await item.getArmorSP(location);
      if (!Number.isInteger(max) || max < 0) {
        throw new Error(`Armor ${item.id} has an invalid ${location} SP maximum.`);
      }
      input.max = String(max);
      if (!input.checkValidity()) {
        input.reportValidity();
        return;
      }
      const current = await item.getArmorSP(location, true);
      if (value === current) return;
      await item.update({ [`system.${location}Location.ablation`]: max - value });

      const armorTracker = location === "head" ? "currentArmorHead" : "currentArmorBody";
      if (this.document.system.externalData?.[armorTracker]?.id === item.id) {
        await this.document.update({
          [`system.externalData.${armorTracker}.value`]: value,
        });
      }
      return;
    }

    throw new Error(`Unknown current equipment value type: ${input.dataset.cprNdCurrentValue}.`);
  }

  #positionCriticalWoundsDrawer() {
    const surface = this.element.querySelector(".cpr-nd-surface");
    const drawer = surface?.querySelector(".cpr-nd-wounds-drawer");
    const trigger = surface?.querySelector("[data-cpr-nd-action='open-critical-wounds']");
    if (!surface || !drawer || !trigger) {
      throw new Error("Unable to position the critical wounds drawer.");
    }

    const surfaceRect = surface.getBoundingClientRect();
    const triggerRect = trigger.getBoundingClientRect();
    const width = Math.max(0, Math.min(280, surfaceRect.width - 24));
    const left = Math.max(12, Math.min(triggerRect.left - surfaceRect.left, surfaceRect.width - width - 12));
    const top = triggerRect.bottom - surfaceRect.top + 6;
    const maxHeight = Math.max(0, Math.min(300, surfaceRect.bottom - triggerRect.bottom - 18));
    drawer.style.left = `${left}px`;
    drawer.style.top = `${top}px`;
    drawer.style.width = `${width}px`;
    drawer.style.maxHeight = `${maxHeight}px`;
  }

  async #refreshCriticalWoundsDrawer() {
    const injuries = Array.from(this.document.itemTypes.criticalInjury ?? [])
      .sort((a, b) => a.name.localeCompare(b.name, game.i18n.lang))
      .map((injury) => ({
        id: injury.id,
        name: injury.name,
        deathSaveIncrease: injury.system.deathSaveIncrease,
      }));
    const content = await foundry.applications.handlebars.renderTemplate(
      WOUND_TEMPLATE,
      { injuries },
    );
    const drawer = this.element.querySelector(".cpr-nd-wounds-drawer");
    const list = drawer?.querySelector(".cpr-nd-wound-list");
    if (!drawer || !list) throw new Error("Unable to refresh the critical wounds drawer.");

    const template = document.createElement("template");
    template.innerHTML = content.trim();
    const updatedList = template.content.querySelector(".cpr-nd-wound-list");
    if (!updatedList) throw new Error("The critical wounds template did not render a wound list.");
    list.replaceWith(updatedList);

    const count = injuries.length;
    const recordButton = this.element.querySelector("[data-cpr-nd-action='open-critical-wounds']");
    const countLabel = recordButton?.querySelector("[data-cpr-nd-wound-count]");
    const drawerLabel = drawer.querySelector(".cpr-nd-drawer-head small");
    if (!recordButton || !countLabel || !drawerLabel) throw new Error("Unable to refresh the critical wounds count.");
    countLabel.textContent = `${count} WOUNDS OPEN`;
    countLabel.classList.toggle("has-open-wounds", count > 0);
    drawerLabel.textContent = `TRAUMA RECORD // ${count} OPEN`;
    this.#positionCriticalWoundsDrawer();
  }

  async #adjustEmpathy(amount) {
    if (!this.isEditable) return;
    const empathy = this.document.system.stats.emp;
    const current = Number(empathy.value) || 0;
    const max = Math.max(0, Number(empathy.max) || 0);
    const value = Math.min(max, Math.max(0, current + amount));
    if (value === current) return;
    await this.document.update({ "system.stats.emp.value": value });
  }

  async #adjustLuck(amount) {
    if (!this.isEditable) return;
    const luck = this.document.system.stats.luck;
    const current = Number(luck.value) || 0;
    const max = Math.max(0, Math.floor(Number(luck.max ?? luck.value) || 0));
    const value = Math.min(max, Math.max(0, current + amount));
    if (value === current) return;
    await this.document.update({ "system.stats.luck.value": value });
  }

  async #roll(target, event, type, title, subtype) {
    target.dataset.rollType = type;
    if (title) target.dataset.rollTitle = title;
    if (subtype) target.dataset.rollSubtype = subtype;
    await this._onRoll({
      currentTarget: target,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      type: event.type,
    });
  }

  #updateTargetIndicator() {
    const indicators = this.element?.querySelectorAll("[data-cpr-nd-target-indicator]");
    if (!indicators?.length) return;
    const targets = Array.from(game.user.targets ?? []);
    const label = targets.length === 0
      ? "NO TARGET"
      : targets.length === 1
        ? targets[0].name
        : "MULTIPLE TARGETS";
    for (const indicator of indicators) {
      indicator.textContent = label;
      indicator.title = label;
    }
  }

  #filterSkillsByRank(surface, filter) {
    if (!["all", "trained"].includes(filter)) {
      throw new Error(`Unknown skill filter: ${filter}`);
    }
    this._skillsFilter = filter;

    const filterGroup = surface.querySelector(".cpr-nd-skills-filter");
    for (const button of filterGroup?.querySelectorAll("[data-filter]") ?? []) {
      const active = button.dataset.filter === filter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    }

    const groups = surface.querySelector(".cpr-nd-skill-groups");
    if (!groups) return;
    groups.classList.toggle("filter-state-trained", filter === "trained");
    for (const row of groups.querySelectorAll("[data-cpr-nd-skill-row]")) {
      row.hidden = filter === "trained" && Number(row.dataset.rank) === 0;
    }
    for (const group of groups.querySelectorAll("[data-cpr-nd-skill-group]")) {
      group.hidden = !group.querySelector("[data-cpr-nd-skill-row]:not([hidden])");
    }
  }

  #reportError(message, error) {
    console.error(`CPR ND | ${message}`, error);
    ui.notifications.error(game.i18n.localize("CPR.characterSheetND.actionFailed"));
  }
}
