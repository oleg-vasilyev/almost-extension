export const namesAUniqueItem = (query: unknown): boolean =>
  isRecord(query) && (Object.hasOwn(query, A_UNIQUES_NAME) || UNIQUE_RARITIES.has(rarityOf(query)));

type Fields = Readonly<Record<string, unknown>>;

const A_UNIQUES_NAME = "name";

const THE_RARITY_PATH: readonly string[] = ["filters", "type_filters", "filters", "rarity", "option"];

const UNIQUE_RARITIES: ReadonlySet<unknown> = new Set(["unique", "uniquefoil"]);

const isRecord = (value: unknown): value is Fields => typeof value === "object" && value !== null && !Array.isArray(value);

const rarityOf = (query: Fields): unknown =>
  THE_RARITY_PATH.reduce<unknown>((found, field) => (isRecord(found) ? found[field] : null), query);
