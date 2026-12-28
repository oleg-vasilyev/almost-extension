export const BADGED_ITEM_KINDS = { slot: "slot", jewel: "jewel" } as const;

export const BADGED_SLOTS = {
  mainHand: "Weapon 1",
  offHand: "Weapon 2",
  swapMainHand: "Weapon 1 Swap",
  swapOffHand: "Weapon 2 Swap",
  thirdSetMainHand: "Weapon 1 Set 3",
  thirdSetOffHand: "Weapon 2 Set 3",
  helmet: "Helmet",
  bodyArmour: "Body Armour",
  gloves: "Gloves",
  boots: "Boots",
  amulet: "Amulet",
  leftRing: "Ring 1",
  rightRing: "Ring 2",
  thirdRing: "Ring 3",
  belt: "Belt",
  firstCoin: "Prospero's Coin 1",
  secondCoin: "Prospero's Coin 2",
  firstFlask: "Flask 1",
  secondFlask: "Flask 2",
  firstCharm: "Charm 1",
  secondCharm: "Charm 2",
  thirdCharm: "Charm 3",
  fourthCharm: "Charm 4",
  fifthCharm: "Charm 5",
  sixthCharm: "Charm 6",
} as const;

export type BadgedSlot = (typeof BADGED_SLOTS)[keyof typeof BADGED_SLOTS];

export type BadgedItem =
  | { readonly kind: typeof BADGED_ITEM_KINDS.slot; readonly slot: string }
  | { readonly kind: typeof BADGED_ITEM_KINDS.jewel; readonly label: string };
