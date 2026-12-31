import { vi } from "vitest";


type GoodbyeAddressModule = typeof import("./goodbye-address.ts");

export class GoodbyeAddressStub {
  public goodbyeAddressForSpy = vi.fn<GoodbyeAddressModule["goodbyeAddressFor"]>();

  public isAnExtensionVersionSpy = vi.fn<GoodbyeAddressModule["isAnExtensionVersion"]>();

  public readonly module: GoodbyeAddressModule;

  public constructor() {
    this.addressIs("an address of the goodbye page only the stub gives");
    this.takesForAVersion(true);

    this.module = {
      goodbyeAddressFor: (...args: Parameters<GoodbyeAddressModule["goodbyeAddressFor"]>) => this.goodbyeAddressForSpy(...args),
      isAnExtensionVersion: (...args: Parameters<GoodbyeAddressModule["isAnExtensionVersion"]>) => this.isAnExtensionVersionSpy(...args),
    };
  }

  public addressIs(address: string): void {
    this.goodbyeAddressForSpy.mockReturnValue(address);
  }

  public takesForAVersion(taken: boolean): void {
    this.isAnExtensionVersionSpy.mockReturnValue(taken);
  }
}
