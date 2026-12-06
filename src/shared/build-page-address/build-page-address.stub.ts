import { vi } from "vitest";
import type { BuildPageHandOver } from "../models/build-page-hand-over.ts";


type BuildPageAddressModule = typeof import("./build-page-address.ts");

export class BuildPageAddressStub {
  public buildPageAddressForSpy = vi.fn<BuildPageAddressModule["buildPageAddressFor"]>();

  public buildPageHandOverOfSpy = vi.fn<BuildPageAddressModule["buildPageHandOverOf"]>();

  public readonly module: BuildPageAddressModule;

  public constructor() {
    this.addressIs("an address of the build page only the stub gives");
    this.handsOver(null);

    this.module = {
      buildPageAddressFor: (...args: Parameters<BuildPageAddressModule["buildPageAddressFor"]>) => this.buildPageAddressForSpy(...args),
      buildPageHandOverOf: (...args: Parameters<BuildPageAddressModule["buildPageHandOverOf"]>) => this.buildPageHandOverOfSpy(...args),
    };
  }

  public addressIs(address: string): void {
    this.buildPageAddressForSpy.mockReturnValue(address);
  }

  public handsOver(handOver: BuildPageHandOver | null): void {
    this.buildPageHandOverOfSpy.mockReturnValue(handOver);
  }
}
