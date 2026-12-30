import type { GuideBuild } from "../models/guide-build.ts";
import type { GuideSlot } from "../models/guide-slot.ts";
import { WEAPON_SLOTS } from "../models/page-markup.ts";


export const itemInAGuideSlot = (build: GuideBuild, shown: GuideSlot): unknown => {
  const variant = objectsIn(build["profiles"]).find(({ id }) => id === shown.variantId) ?? {};
  const node = A_JEWELS_SLOT.exec(shown.slot)?.groups?.["node"] ?? null;
  const itemNumber = node === null ? itemNumberInASlot(variant, shown) : itemNumberOnANode(variant, shown, Number(node));
  const item = typeof itemNumber === "number" ? objectOf(build["items"])[String(itemNumber)] : null;

  return isAnObject(item) ? Object.fromEntries(Object.entries(item).filter(([part]) => !PARTS_THE_SITE_HAS_NO_USE_FOR.has(part))) : null;
};

type JsonObject = Readonly<Record<string, unknown>>;

const A_JEWELS_SLOT = /^Jewel(?<node>\d+)$/u;

const PARTS_THE_SITE_HAS_NO_USE_FOR: ReadonlySet<string> = new Set(["mods", "buildMetadata", "customText", "name"]);

const itemNumberInASlot = (variant: JsonObject, { setIndex, slot }: GuideSlot): unknown => {
  const items = objectOf(setOf(variant, "equipment", setIndex)["items"]);

  return items[slot] ?? items[slot.replace(WEAPON_SLOTS.offHand, WEAPON_SLOTS.weapon)];
};

const itemNumberOnANode = (variant: JsonObject, { setIndex }: GuideSlot, node: number): unknown => {
  const { name } = setOf(variant, "equipment", setIndex);
  const passives = objectsIn(objectOf(variant["passives"])["variants"]).find((each) => each["name"] === name) ?? setOf(variant, "passives", setIndex);
  const taken = passives["history"];

  return Array.isArray(taken) && taken.includes(node) ? objectOf(passives["jewels"])[String(node)] : null;
};

const setOf = (variant: JsonObject, part: "equipment" | "passives", setIndex: number): JsonObject => {
  const sets = objectsIn(objectOf(variant[part])["variants"]);

  return sets[Math.min(setIndex, sets.length - 1)] ?? {};
};

const isAnObject = (value: unknown): value is JsonObject => typeof value === "object" && value !== null && !Array.isArray(value);

const objectOf = (value: unknown): JsonObject => (isAnObject(value) ? value : {});

const objectsIn = (value: unknown): readonly JsonObject[] => (Array.isArray(value) ? value.filter(isAnObject) : []);
