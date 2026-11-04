import { vi } from "vitest";


type ItemFinderAddressModule = typeof import("./item-finder-address.ts");

export class ItemFinderAddressStub {
  public itemFinderAddressForSpy = vi.fn<ItemFinderAddressModule["itemFinderAddressFor"]>();

  public readonly module: ItemFinderAddressModule;

  public constructor() {
    this.addressIs("an address only the stub gives");

    this.module = {
      THE_TRADE_LINK_PARAMETER: "a trade parameter only the stub names",
      itemFinderAddressFor: (...args: Parameters<ItemFinderAddressModule["itemFinderAddressFor"]>) => this.itemFinderAddressForSpy(...args),
    };
  }

  public addressIs(address: string): void {
    this.itemFinderAddressForSpy.mockReturnValue(address);
  }
}
