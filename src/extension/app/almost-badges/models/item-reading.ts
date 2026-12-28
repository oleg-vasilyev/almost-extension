import type { BadgeSuspicion } from "./badge-suspicions.ts";
import type { PageWindow } from "./page-window.ts";


export interface FoundItem {
  readonly tile: HTMLElement;
  readonly key: string;
  readonly address: () => string;
  readonly inTabOrder: boolean;
}

export interface ItemsFound {
  readonly seen: number;
  readonly items: readonly FoundItem[];
  readonly suspicions: readonly BadgeSuspicion[];
  readonly askForTheBuild: (() => Promise<boolean>) | null;
}

export interface ItemReading {
  readonly itemsIn: (view: PageWindow, site: string) => ItemsFound;
  readonly itemPages: RegExp;
  readonly noItemSuspicion: BadgeSuspicion;
}
