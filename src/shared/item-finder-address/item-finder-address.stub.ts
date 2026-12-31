import { vi } from "vitest";


type ItemFinderAddressModule = typeof import("./item-finder-address.ts");

export class ItemFinderAddressStub {
  public itemFinderAddressForSpy = vi.fn<ItemFinderAddressModule["itemFinderAddressFor"]>();

  public itemFinderAddressWithAnAnointForSpy = vi.fn<ItemFinderAddressModule["itemFinderAddressWithAnAnointFor"]>();

  public buildFragmentForSpy = vi.fn<ItemFinderAddressModule["buildFragmentFor"]>();

  public buildFragmentOfSpy = vi.fn<ItemFinderAddressModule["buildFragmentOf"]>();

  public pathOfBuildingCodeFragmentForSpy = vi.fn<ItemFinderAddressModule["pathOfBuildingCodeFragmentFor"]>();

  public pathOfBuildingCodeFragmentOfSpy = vi.fn<ItemFinderAddressModule["pathOfBuildingCodeFragmentOf"]>();

  public maxrollItemFragmentForSpy = vi.fn<ItemFinderAddressModule["maxrollItemFragmentFor"]>();

  public maxrollItemJsonOfSpy = vi.fn<ItemFinderAddressModule["maxrollItemJsonOf"]>();

  public readonly module: ItemFinderAddressModule;

  public constructor() {
    this.addressIs("an address only the stub gives");
    this.itemFinderAddressWithAnAnointForSpy.mockReturnValue("an address with an anoint only the stub gives");
    this.buildFragmentForSpy.mockReturnValue("#a fragment only the stub writes");
    this.buildFragmentOfSpy.mockReturnValue(null);
    this.pathOfBuildingCodeFragmentForSpy.mockReturnValue("#a code fragment only the stub writes");
    this.pathOfBuildingCodeFragmentOfSpy.mockReturnValue(null);
    this.maxrollItemFragmentForSpy.mockReturnValue("#a Maxroll item's fragment only the stub writes");
    this.maxrollItemJsonOfSpy.mockReturnValue(null);

    this.module = {
      THE_TRADE_LINK_PARAMETER: "a trade parameter only the stub names",
      itemFinderAddressFor: (...args: Parameters<ItemFinderAddressModule["itemFinderAddressFor"]>) => this.itemFinderAddressForSpy(...args),
      THE_ANOINT_PARAMETER: "an anoint parameter only the stub names",
      itemFinderAddressWithAnAnointFor: (...args: Parameters<ItemFinderAddressModule["itemFinderAddressWithAnAnointFor"]>) =>
        this.itemFinderAddressWithAnAnointForSpy(...args),
      buildFragmentFor: (...args: Parameters<ItemFinderAddressModule["buildFragmentFor"]>) => this.buildFragmentForSpy(...args),
      buildFragmentOf: (...args: Parameters<ItemFinderAddressModule["buildFragmentOf"]>) => this.buildFragmentOfSpy(...args),
      pathOfBuildingCodeFragmentFor: (...args: Parameters<ItemFinderAddressModule["pathOfBuildingCodeFragmentFor"]>) =>
        this.pathOfBuildingCodeFragmentForSpy(...args),
      pathOfBuildingCodeFragmentOf: (...args: Parameters<ItemFinderAddressModule["pathOfBuildingCodeFragmentOf"]>) =>
        this.pathOfBuildingCodeFragmentOfSpy(...args),
      maxrollItemFragmentFor: (...args: Parameters<ItemFinderAddressModule["maxrollItemFragmentFor"]>) => this.maxrollItemFragmentForSpy(...args),
      maxrollItemJsonOf: (...args: Parameters<ItemFinderAddressModule["maxrollItemJsonOf"]>) => this.maxrollItemJsonOfSpy(...args),
    };
  }

  public addressIs(address: string): void {
    this.itemFinderAddressForSpy.mockReturnValue(address);
  }
}
