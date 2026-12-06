import { vi } from "vitest";


type FragmentPairsModule = typeof import("./fragment-pairs.ts");

export class FragmentPairsStub {
  public fragmentOfPairsSpy = vi.fn<FragmentPairsModule["fragmentOfPairs"]>();

  public pairsOfFragmentSpy = vi.fn<FragmentPairsModule["pairsOfFragment"]>();

  public readonly module: FragmentPairsModule;

  public constructor() {
    this.fragmentOfPairsSpy.mockReturnValue("#a fragment only the stub writes");
    this.readsPairs({});

    this.module = {
      fragmentOfPairs: (...args: Parameters<FragmentPairsModule["fragmentOfPairs"]>) => this.fragmentOfPairsSpy(...args),
      pairsOfFragment: (...args: Parameters<FragmentPairsModule["pairsOfFragment"]>) => this.pairsOfFragmentSpy(...args),
    };
  }

  public readsPairs(pairs: Readonly<Record<string, string>>): void {
    this.pairsOfFragmentSpy.mockReturnValue(new Map(Object.entries(pairs)));
  }
}
