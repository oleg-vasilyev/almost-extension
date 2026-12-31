import { GoodbyeAddressStub } from "@almost/shared/goodbye-address/goodbye-address.stub.ts";
import { beforeEach, describe, expect, it, vi } from "vitest";


const goodbyeAddress = new GoodbyeAddressStub();

vi.mock("@almost/shared/goodbye-address/goodbye-address.ts", () => goodbyeAddress.module);

const { openTheGoodbyePageOnceRemoved } = await import("./uninstall-address.ts");


const THE_SITE = "https://a-site-only-this-spec-names.test";

const THE_VERSION = "9.8.7";

const THE_ADDRESS = "an address only this spec gives";

const asked = async (refusal: Error | null = null) => {
  const setUninstallAddress = vi.fn(async (_address: string) => {
    await Promise.resolve();

    if (refusal !== null) {
      throw refusal;
    }
  });
  const erred = vi.fn<(error: unknown) => void>();

  openTheGoodbyePageOnceRemoved({ setUninstallAddress, site: THE_SITE, version: THE_VERSION, erred });
  await theNextTask();

  return { setUninstallAddress, erred };
};

const theNextTask = async (): Promise<void> =>
  await new Promise((resolve) => {
    setTimeout(resolve);
  });

beforeEach(() => {
  vi.clearAllMocks();
  goodbyeAddress.addressIs(THE_ADDRESS);
});

describe("openTheGoodbyePageOnceRemoved", () => {
  it("asks for the address of the goodbye page with the site and the version in their places", async () => {
    await asked();

    expect(goodbyeAddress.goodbyeAddressForSpy).toHaveBeenCalledExactlyOnceWith(THE_SITE, THE_VERSION);
  });

  it("gives the browser that address to open at the removal, and reports nothing", async () => {
    const { setUninstallAddress, erred } = await asked();

    expect(setUninstallAddress).toHaveBeenCalledExactlyOnceWith(THE_ADDRESS);
    expect(erred).not.toHaveBeenCalled();
  });

  it("hands a browser's refusal of the address to the error report", async () => {
    const refusal = new Error("a refusal only this spec throws");

    const { erred } = await asked(refusal);

    expect(erred).toHaveBeenCalledExactlyOnceWith(refusal);
  });
});
