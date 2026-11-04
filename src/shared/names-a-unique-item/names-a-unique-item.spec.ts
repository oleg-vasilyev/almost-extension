import { describe, expect, it } from "vitest";
import { namesAUniqueItem } from "./names-a-unique-item.ts";


const A_RARES_QUERY = {
  status: { option: "securable" },
  stats: [{ type: "and", filters: [{ id: "explicit.stat_2231156303", value: { min: 75 } }] }],
  filters: { type_filters: { filters: { category: { option: "weapon.wand" } } } },
};

const withRarity = (option: unknown): unknown => ({
  ...A_RARES_QUERY,
  filters: { type_filters: { filters: { category: { option: "weapon.wand" }, rarity: { option } } } },
});

describe("namesAUniqueItem", () => {
  it("is false for a guide's rare, which names neither an item nor a rarity", () => {
    expect(namesAUniqueItem(A_RARES_QUERY)).toBe(false);
  });

  it("is true for a query that names an item, as every unique's link of the night's sweep did", () => {
    expect(namesAUniqueItem({ ...A_RARES_QUERY, name: "Widowhail" })).toBe(true);
  });

  it("is true for a name the query carries even when it is empty", () => {
    expect(namesAUniqueItem({ ...A_RARES_QUERY, name: "" })).toBe(true);
  });

  it.each(["unique", "uniquefoil"])("is true for the rarity %s with no name", (option) => {
    expect(namesAUniqueItem(withRarity(option))).toBe(true);
  });

  it.each(["normal", "magic", "rare", "nonunique"])("is false for the rarity %s", (option) => {
    expect(namesAUniqueItem(withRarity(option))).toBe(false);
  });

  it("is false when the rarity's place holds something that is no option", () => {
    expect(namesAUniqueItem({ ...A_RARES_QUERY, filters: { type_filters: { filters: { rarity: "unique" } } } })).toBe(false);
    expect(namesAUniqueItem({ ...A_RARES_QUERY, filters: { type_filters: ["unique"] } })).toBe(false);
  });

  it.each([null, "a query", ["name"], 42])("is false for %j, which is no query at all", (query) => {
    expect(namesAUniqueItem(query)).toBe(false);
  });

  it("does not take a name inherited rather than carried", () => {
    expect(namesAUniqueItem(Object.create({ name: "Widowhail" }) as unknown)).toBe(false);
  });
});
