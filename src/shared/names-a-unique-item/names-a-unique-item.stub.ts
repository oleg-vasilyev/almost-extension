import { vi } from "vitest";


type NamesAUniqueItemModule = typeof import("./names-a-unique-item.ts");

export class NamesAUniqueItemStub {
  public namesAUniqueItemSpy = vi.fn<NamesAUniqueItemModule["namesAUniqueItem"]>();

  public readonly module: NamesAUniqueItemModule;

  public constructor() {
    this.unique(false);

    this.module = {
      namesAUniqueItem: (...args: Parameters<NamesAUniqueItemModule["namesAUniqueItem"]>) => this.namesAUniqueItemSpy(...args),
    };
  }

  public unique(unique: boolean): void {
    this.namesAUniqueItemSpy.mockReturnValue(unique);
  }
}
