import { describe, expect, it } from "vitest";
import { THE_CHROME_EXTENSIONS_SCHEME, THE_FIREFOX_EXTENSIONS_SCHEME, THE_STORES_EXTENSION_ID } from "./extension-origin.ts";


describe("the extension's origin", () => {
  it("is chrome-extension:// followed by the store build's id, the origin the error report receiver lets in", () => {
    expect(THE_CHROME_EXTENSIONS_SCHEME).toBe("chrome-extension://");
    expect(THE_STORES_EXTENSION_ID).toBe("aihelhijhgmcaddmcnioinemckpdkgpf");
  });

  it("is moz-extension:// in Firefox, which follows it with an id of its own for each install", () => {
    expect(THE_FIREFOX_EXTENSIONS_SCHEME).toBe("moz-extension://");
  });
});
