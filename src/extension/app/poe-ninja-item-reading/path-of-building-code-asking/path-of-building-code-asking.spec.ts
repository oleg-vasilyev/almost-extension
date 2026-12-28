import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { codeAddressOf } from "./code-address/code-address.ts";
import { ANSWER_FORMS } from "./models/answer-forms.ts";
import { PAGE_CODE_KINDS, type PageCode, type PageCodeOn } from "./models/page-code.ts";


const codeAddressSpy = vi.fn<typeof codeAddressOf>();

vi.mock("./code-address/code-address.ts", () => ({
  codeAddressOf: (...args: Parameters<typeof codeAddressOf>) => codeAddressSpy(...args),
}));

const { pageCodeAskedWith } = await import("./path-of-building-code-asking.ts");


const THE_CODE = "eNrtA_code+only/this-spec=";

const THE_HREF = "https://a-builds-site-only-this-spec-names.test/a-code";

const AS_TEXT = { href: THE_HREF, form: ANSWER_FORMS.text };

const AS_JSON = { href: THE_HREF, form: ANSWER_FORMS.json };

const FOUR_SECONDS = 4000;

const OK = 200;

const NOT_FOUND = 404;

const fetchSpy = vi.fn<typeof fetch>();

const timeoutSpy = vi.spyOn(AbortSignal, "timeout");

const answering = (body: string, status = OK): void => {
  fetchSpy.mockImplementation(async () => Promise.resolve(new Response(body, { status })));
};

const askOf = (code: PageCode): (() => Promise<boolean>) => {
  if (code.kind !== PAGE_CODE_KINDS.notAsked) {
    throw new Error(`The page's code is ${code.kind}, so there is nothing to ask.`);
  }

  return code.ask;
};

const askedOn = async (codeOn: PageCodeOn): Promise<boolean> => askOf(codeOn(window))();

describe("pageCodeAskedWith", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    codeAddressSpy.mockReturnValue(AS_TEXT);
    answering(THE_CODE);
  });

  afterEach(() => {
    codeAddressSpy.mockReset();
  });

  it("says the code is nowhere on a page with no address for it, and looks again the next time", () => {
    const codeOn = pageCodeAskedWith(fetchSpy);

    codeAddressSpy.mockReturnValueOnce(null);

    expect(codeOn(window)).toEqual({ kind: PAGE_CODE_KINDS.nowhere });
    expect(codeOn(window).kind).toBe(PAGE_CODE_KINDS.notAsked);
    expect(codeAddressSpy).toHaveBeenCalledWith(window);
  });

  it("asks nothing by itself", () => {
    pageCodeAskedWith(fetchSpy)(window);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it.each([
    ["text", AS_TEXT, THE_CODE],
    ["text with a line's end after it", AS_TEXT, `${THE_CODE}\n`],
    ["JSON", AS_JSON, JSON.stringify({ export: THE_CODE })],
  ])("gives the code answered as %s once asked, and asks no second time", async (_, address, body) => {
    codeAddressSpy.mockReturnValue(address);
    answering(body);

    const codeOn = pageCodeAskedWith(fetchSpy);

    expect(await askedOn(codeOn)).toBe(true);
    expect(codeOn(window)).toEqual({ kind: PAGE_CODE_KINDS.given, code: THE_CODE });
    expect(fetchSpy).toHaveBeenCalledOnce();
    expect(fetchSpy.mock.calls[0]?.[0]).toBe(THE_HREF);
  });

  it("waits four seconds and no longer, while the press may still open a tab", async () => {
    await askedOn(pageCodeAskedWith(fetchSpy));

    expect(timeoutSpy).toHaveBeenCalledExactlyOnceWith(FOUR_SECONDS);
    expect(fetchSpy.mock.calls[0]?.[1]?.signal).toBe(timeoutSpy.mock.results[0]?.value);
  });

  it.each([
    ["a refusal", AS_TEXT, THE_CODE, NOT_FOUND],
    ["a page in place of the code", AS_TEXT, "<!doctype html><html></html>", OK],
    ["an empty answer", AS_TEXT, "", OK],
    ["JSON that does not read", AS_JSON, "{", OK],
    ["JSON with no code", AS_JSON, "{}", OK],
    ["JSON whose code is null", AS_JSON, JSON.stringify({ export: null }), OK],
    ["JSON that is null", AS_JSON, "null", OK],
    ["JSON that is a string", AS_JSON, JSON.stringify(THE_CODE), OK],
  ])("gives no code for %s, and may be asked again", async (_, address, body, status) => {
    codeAddressSpy.mockReturnValue(address);
    answering(body, status);

    const codeOn = pageCodeAskedWith(fetchSpy);

    expect(await askedOn(codeOn)).toBe(false);
    expect(codeOn(window).kind).toBe(PAGE_CODE_KINDS.notAsked);
  });

  it("gives no code when the request itself fails, and the next ask may give it", async () => {
    const codeOn = pageCodeAskedWith(fetchSpy);

    fetchSpy.mockRejectedValueOnce(new Error("A network error only this spec throws"));

    expect(await askedOn(codeOn)).toBe(false);
    expect(await askedOn(codeOn)).toBe(true);
  });
});
