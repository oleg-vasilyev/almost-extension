import { describe, expect, it } from "vitest";
import { THE_EXTENSIONS_SCHEME, THE_STORES_EXTENSION_ID } from "./extension-origin.ts";


describe("the extension's origin", () => {
  it("is chrome-extension:// followed by the store build's id, the origin the error report receiver lets in", () => {
    expect(THE_EXTENSIONS_SCHEME).toBe("chrome-extension://");
    expect(THE_STORES_EXTENSION_ID).toBe("aihelhijhgmcaddmcnioinemckpdkgpf");
  });
});
