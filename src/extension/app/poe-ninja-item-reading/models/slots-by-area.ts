import { BADGED_SLOTS, type BadgedSlot } from "@almost/shared/models/badged-item.ts";


export const GEAR_SLOTS_BY_AREA: ReadonlyMap<string, BadgedSlot> = new Map<string, BadgedSlot>([
  ["Weapon", BADGED_SLOTS.mainHand],
  ["Offhand", BADGED_SLOTS.offHand],
  ["Helm", BADGED_SLOTS.helmet],
  ["BodyArmour", BADGED_SLOTS.bodyArmour],
  ["Gloves", BADGED_SLOTS.gloves],
  ["Boots", BADGED_SLOTS.boots],
  ["Amulet", BADGED_SLOTS.amulet],
  ["Ring", BADGED_SLOTS.leftRing],
  ["Ring2", BADGED_SLOTS.rightRing],
  ["Ring3", BADGED_SLOTS.thirdRing],
  ["Belt", BADGED_SLOTS.belt],
]);

export const SLOTS_BY_AREA_BY_WEAPON_TAB: ReadonlyMap<string, ReadonlyMap<string, BadgedSlot>> = new Map([
  [
    "II",
    new Map<string, BadgedSlot>([
      ["Weapon", BADGED_SLOTS.swapMainHand],
      ["Offhand", BADGED_SLOTS.swapOffHand],
    ]),
  ],
  [
    "III",
    new Map<string, BadgedSlot>([
      ["Weapon", BADGED_SLOTS.thirdSetMainHand],
      ["Offhand", BADGED_SLOTS.thirdSetOffHand],
    ]),
  ],
]);

export const SLOTS_IN_ORDER_BY_FLASK_AREA: ReadonlyMap<string, readonly BadgedSlot[]> = new Map<string, readonly BadgedSlot[]>([
  ["LifeFlask", [BADGED_SLOTS.firstFlask]],
  ["ManaFlask", [BADGED_SLOTS.secondFlask]],
  [
    "Charms",
    [
      BADGED_SLOTS.firstCharm,
      BADGED_SLOTS.secondCharm,
      BADGED_SLOTS.thirdCharm,
      BADGED_SLOTS.fourthCharm,
      BADGED_SLOTS.fifthCharm,
      BADGED_SLOTS.sixthCharm,
    ],
  ],
]);

export const COIN_SLOTS_IN_ORDER: readonly BadgedSlot[] = [BADGED_SLOTS.firstCoin, BADGED_SLOTS.secondCoin];
