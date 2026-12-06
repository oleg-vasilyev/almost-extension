import { describe, expect, it } from "vitest";
import { BUILD_PAGE_PATH } from "./build-page-hand-over.ts";


describe("BUILD_PAGE_PATH", () => {
  it("is from-pob-code, the path of the site's build page", () => {
    expect(BUILD_PAGE_PATH).toBe("from-pob-code");
  });
});
