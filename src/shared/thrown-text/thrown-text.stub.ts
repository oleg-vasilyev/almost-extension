import { vi } from "vitest";
import type { ThrownText } from "./thrown-text.ts";


type ThrownTextModule = typeof import("./thrown-text.ts");

const A_THROWN_TEXT: ThrownText = { name: "AStubbedError", message: "a stubbed message", frames: ["a-stubbed-file.js:1:1"] };

export class ThrownTextStub {
  public thrownTextOfSpy = vi.fn<ThrownTextModule["thrownTextOf"]>();

  public readonly module: ThrownTextModule;

  public constructor() {
    this.reads(A_THROWN_TEXT);

    this.module = {
      thrownTextOf: (...args: Parameters<ThrownTextModule["thrownTextOf"]>) => this.thrownTextOfSpy(...args),
    };
  }

  public reads(text: ThrownText): void {
    this.thrownTextOfSpy.mockReturnValue(text);
  }
}
