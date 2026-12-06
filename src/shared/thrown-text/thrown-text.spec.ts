import { describe, expect, it } from "vitest";
import { ERROR_REPORT_CAPS } from "../models/error-report.ts";
import { thrownTextOf } from "./thrown-text.ts";


const NO_FRAMES: readonly string[] = [];

const THE_SITE = "https://almost.trade";

const THE_DEV_SERVER = "http://localhost:4200";

const OVER_THE_CAP = 25;

const digitsOf = (length: number): string => Array.from({ length }, (_, index) => String(index % 10)).join("");

const anErrorWith = (message: string, stack: string | null = null): Error => {
  const error = new Error(message);

  if (stack === null) {
    Reflect.deleteProperty(error, "stack");
  } else {
    error.stack = stack;
  }

  return error;
};

const stackOf = (...lines: readonly string[]): string => ["Error: a header only this spec writes", ...lines].join("\n");

const chromeFrame = (address: string): string => `    at Object.next (${address})`;

const chromeFrameWithoutName = (address: string): string => `    at ${address}`;

const firefoxFrame = (address: string): string => `handler@${address}`;

describe("thrownTextOf", () => {
  describe("an Error's name", () => {
    it("is the error's own name", () => {
      const error = new TypeError("a message only the name case throws");

      expect(thrownTextOf(error, THE_SITE).name).toBe("TypeError");
    });

    it("is cut to the most word characters", () => {
      const error = new Error("a message only the long name case throws");
      error.name = digitsOf(ERROR_REPORT_CAPS.mostWordCharacters + OVER_THE_CAP);

      expect(thrownTextOf(error, THE_SITE).name).toBe(digitsOf(ERROR_REPORT_CAPS.mostWordCharacters));
    });

    it("keeps a name exactly as long as the cap whole", () => {
      const error = new Error("a message only the name at the cap case throws");
      error.name = digitsOf(ERROR_REPORT_CAPS.mostWordCharacters);

      expect(thrownTextOf(error, THE_SITE).name).toBe(digitsOf(ERROR_REPORT_CAPS.mostWordCharacters));
    });
  });

  describe("an Error's message", () => {
    it("is the error's own message when it holds no address", () => {
      const error = anErrorWith("Cannot read properties of undefined (reading 'items')");

      expect(thrownTextOf(error, THE_SITE).message).toBe("Cannot read properties of undefined (reading 'items')");
    });

    it("loses the path, the query and the hash of a trade2 link, whose path holds the item's search id", () => {
      const error = anErrorWith(
        "Failed to fetch https://www.pathofexile.com/trade2/search/poe2/Fate%20of%20the%20Vaal/Zk3q9Lm2p?q=SECRETQUERY#SECRETHASH (status 502)",
      );

      const { message } = thrownTextOf(error, THE_SITE);

      expect(message).toBe("Failed to fetch https://www.pathofexile.com (status 502)");
    });

    it("keeps a port and the plain http scheme in the origin it leaves", () => {
      const error = anErrorWith("Redirected to http://localhost:4200/from-pob-code/Kf82nQ0z?code=SECRETCODE and stopped");

      expect(thrownTextOf(error, THE_SITE).message).toBe("Redirected to http://localhost:4200 and stopped");
    });

    it("loses a query that follows the host with no path between", () => {
      const error = anErrorWith("Opened https://bare-query.example.test?id=SECRETBAREQUERY then failed");

      expect(thrownTextOf(error, THE_SITE).message).toBe("Opened https://bare-query.example.test then failed");
    });

    it("loses a hash that follows the host with no path between", () => {
      const error = anErrorWith("Jumped to https://bare-hash.example.test#SECRETBAREHASH and stopped");

      expect(thrownTextOf(error, THE_SITE).message).toBe("Jumped to https://bare-hash.example.test and stopped");
    });

    it("cuts an address inside a Firefox install to its scheme, since the id after it is that one player's", () => {
      const error = anErrorWith("Could not load moz-extension://3f2b9c4e-8d1a-4f6b-9e2c-7a5d0b1c4e8f/background.js at start");

      expect(thrownTextOf(error, THE_SITE).message).toBe("Could not load moz-extension:// at start");
    });

    it("cuts every address in the message, not the first alone", () => {
      const error = anErrorWith(
        "From https://one.example.test/first/SECRETONE?a=1 to https://two.example.test/second/SECRETTWO#b and http://three.example.test/third/SECRETTHREE",
      );

      expect(thrownTextOf(error, THE_SITE).message).toBe("From https://one.example.test to https://two.example.test and http://three.example.test");
    });

    it("stops an address at a quote and keeps the quote", () => {
      const error = anErrorWith(`Refused "https://quoted.example.test/a/SECRETQUOTED?x=1" and 'https://single.example.test/b/SECRETSINGLE'`);

      expect(thrownTextOf(error, THE_SITE).message).toBe(`Refused "https://quoted.example.test" and 'https://single.example.test'`);
    });

    it("is cut to the most message characters", () => {
      const error = anErrorWith(digitsOf(ERROR_REPORT_CAPS.mostMessageCharacters + OVER_THE_CAP));

      expect(thrownTextOf(error, THE_SITE).message).toBe(digitsOf(ERROR_REPORT_CAPS.mostMessageCharacters));
    });

    it("keeps a message exactly as long as the cap whole", () => {
      const error = anErrorWith(digitsOf(ERROR_REPORT_CAPS.mostMessageCharacters));

      expect(thrownTextOf(error, THE_SITE).message).toBe(digitsOf(ERROR_REPORT_CAPS.mostMessageCharacters));
    });

    it("cuts the addresses before the cap, so the text a long path pushed out of reach stays", () => {
      const longPath = `/${digitsOf(ERROR_REPORT_CAPS.mostMessageCharacters + OVER_THE_CAP)}`;
      const error = anErrorWith(`see https://long.example.test${longPath} and then the tail only this case ends with`);

      expect(thrownTextOf(error, THE_SITE).message).toBe("see https://long.example.test and then the tail only this case ends with");
    });
  });

  describe("an Error's frames", () => {
    it("reduces a Chrome frame in the site's bundle to its file, line and column", () => {
      const error = anErrorWith("a message only the Chrome frame case throws", stackOf(chromeFrame(`${THE_SITE}/chunk-4F7KQ2XA.js:1:23456`)));

      expect(thrownTextOf(error, THE_SITE).frames).toEqual(["chunk-4F7KQ2XA.js:1:23456"]);
    });

    it("reduces a Chrome frame with no function name the same way", () => {
      const error = anErrorWith("a message only the nameless frame case throws", stackOf(chromeFrameWithoutName(`${THE_SITE}/main-B9X2LQ0P.js:3:44`)));

      expect(thrownTextOf(error, THE_SITE).frames).toEqual(["main-B9X2LQ0P.js:3:44"]);
    });

    it("reduces a Firefox frame in the site's bundle to its file, line and column", () => {
      const error = anErrorWith("a message only the Firefox frame case throws", stackOf(firefoxFrame(`${THE_SITE}/chunk-ZP81MD3C.js:77:901`)));

      expect(thrownTextOf(error, THE_SITE).frames).toEqual(["chunk-ZP81MD3C.js:77:901"]);
    });

    it("drops the folders in front of the file", () => {
      const error = anErrorWith("a message only the folders case throws", stackOf(chromeFrame(`${THE_SITE}/assets/scripts/deep/polyfills-Q3.js:5:6`)));

      expect(thrownTextOf(error, THE_SITE).frames).toEqual(["polyfills-Q3.js:5:6"]);
    });

    it("drops a query string after the file", () => {
      const error = anErrorWith(
        "a message only the query case throws",
        stackOf(chromeFrame(`${THE_SITE}/chunk-QRY1.js?v=SECRETVERSION&x=9:12:34`), firefoxFrame(`${THE_SITE}/chunk-QRY2.js?v=SECRETVERSION:56:78`)),
      );

      expect(thrownTextOf(error, THE_SITE).frames).toEqual(["chunk-QRY1.js:12:34", "chunk-QRY2.js:56:78"]);
    });

    it("keeps the frames in the order of the stack", () => {
      const error = anErrorWith(
        "a message only the order case throws",
        stackOf(chromeFrame(`${THE_SITE}/third-bottom.js:3:3`), chromeFrame(`${THE_SITE}/first-top.js:1:1`), chromeFrame(`${THE_SITE}/second-middle.js:2:2`)),
      );

      expect(thrownTextOf(error, THE_SITE).frames).toEqual(["third-bottom.js:3:3", "first-top.js:1:1", "second-middle.js:2:2"]);
    });

    it("never lists a frame of another origin, an extension or a CDN among the site's", () => {
      const error = anErrorWith(
        "a message only the foreign frames case throws",
        stackOf(
          chromeFrame("chrome-extension://abcdefghijklmnopabcdefghijklmnop/content-script.js:8:9"),
          chromeFrame("https://cdn.example.test/lib/vendor-ONE.js:10:20"),
          chromeFrame(`${THE_SITE}/own-frame.js:30:40`),
          firefoxFrame("moz-extension://1a2b3c4d-0000-1111-2222-333344445555/inject-TWO.js:50:60"),
          chromeFrame("https://almost.trade.lookalike.example.test/lookalike-THREE.js:70:80"),
          firefoxFrame("https://static.example.test/vendor-FOUR.js:90:100"),
        ),
      );

      expect(thrownTextOf(error, THE_SITE).frames).toEqual(["own-frame.js:30:40"]);
    });

    it("reads the origin it is given, not the site's", () => {
      const error = anErrorWith(
        "a message only the dev origin case throws",
        stackOf(chromeFrame(`${THE_DEV_SERVER}/chunk-DEV.js:11:22`), chromeFrame(`${THE_SITE}/chunk-DEPLOYED.js:33:44`)),
      );

      expect(thrownTextOf(error, THE_DEV_SERVER).frames).toEqual(["chunk-DEV.js:11:22"]);
    });

    it("leaves out a line that names the origin but no file, line and column", () => {
      const error = anErrorWith(
        "a message only the placeless line case throws",
        stackOf(
          chromeFrameWithoutName(`${THE_SITE}/`),
          chromeFrame(`${THE_SITE}/privacy.html:4:5`),
          chromeFrame(`${THE_SITE}/chunk-NOLINE.js`),
          chromeFrame(`${THE_SITE}/chunk-KEPT.js:6:7`),
        ),
      );

      expect(thrownTextOf(error, THE_SITE).frames).toEqual(["chunk-KEPT.js:6:7"]);
    });

    it("lists at most the most frames, the top ones", () => {
      const lines = Array.from({ length: ERROR_REPORT_CAPS.mostFrames + OVER_THE_CAP }, (_, index) => chromeFrame(`${THE_SITE}/chunk-${String(index)}.js:${String(index)}:1`));
      const topFrames = Array.from({ length: ERROR_REPORT_CAPS.mostFrames }, (_, index) => `chunk-${String(index)}.js:${String(index)}:1`);

      const { frames } = thrownTextOf(anErrorWith("a message only the many frames case throws", stackOf(...lines)), THE_SITE);

      expect(frames).toEqual(topFrames);
    });

    it("cuts a frame to the most frame characters", () => {
      const prefix = "chunk-";
      const error = anErrorWith(
        "a message only the long frame case throws",
        stackOf(chromeFrame(`${THE_SITE}/${prefix}${"a".repeat(ERROR_REPORT_CAPS.mostFrameCharacters + OVER_THE_CAP)}.js:1:2`)),
      );

      expect(thrownTextOf(error, THE_SITE).frames).toEqual([`${prefix}${"a".repeat(ERROR_REPORT_CAPS.mostFrameCharacters - prefix.length)}`]);
    });

    it("has none when the error carries no stack", () => {
      const error = anErrorWith("a message only the stackless case throws");

      expect(thrownTextOf(error, THE_SITE).frames).toEqual(NO_FRAMES);
    });

    it("has none when no line of the stack names the origin", () => {
      const error = anErrorWith("a message only the foreign stack case throws", stackOf(chromeFrame("https://cdn.example.test/only-FOREIGN.js:1:2")));

      expect(thrownTextOf(error, THE_SITE).frames).toEqual(NO_FRAMES);
    });
  });

  describe("a thrown value that is not an Error", () => {
    it("is named NotAnError, with its text as the message and no frames", () => {
      expect(thrownTextOf("a string only this case throws", THE_SITE)).toEqual({
        name: "NotAnError",
        message: "a string only this case throws",
        frames: NO_FRAMES,
      });
    });

    it.each([
      { thrown: 4711, text: "4711" },
      { thrown: null, text: "null" },
      { thrown: { toString: (): string => "an object that prints itself" }, text: "an object that prints itself" },
    ])("prints $text for a thrown $thrown", ({ thrown, text }) => {
      expect(thrownTextOf(thrown, THE_SITE)).toEqual({ name: "NotAnError", message: text, frames: NO_FRAMES });
    });

    it("cuts every address in its text to the origin alone", () => {
      const thrown = "rejected https://api.example.test/secret/SECRETPATH?token=SECRETTOKEN#SECRETHASH by https://other.example.test/x/SECRETX";

      expect(thrownTextOf(thrown, THE_SITE).message).toBe("rejected https://api.example.test by https://other.example.test");
    });

    it("cuts its text to the most message characters", () => {
      const thrown = digitsOf(ERROR_REPORT_CAPS.mostMessageCharacters + OVER_THE_CAP);

      expect(thrownTextOf(thrown, THE_SITE).message).toBe(digitsOf(ERROR_REPORT_CAPS.mostMessageCharacters));
    });

    it("names no frames even when the value carries a stack of the site's own", () => {
      const thrown = { stack: stackOf(chromeFrame(`${THE_SITE}/chunk-LOOKALIKE.js:1:2`)) };

      expect(thrownTextOf(thrown, THE_SITE).frames).toEqual(NO_FRAMES);
    });

    it("is unprintable when String() throws on it", () => {
      const thrown: unknown = Object.create(null);

      expect(thrownTextOf(thrown, THE_SITE)).toEqual({ name: "NotAnError", message: "unprintable", frames: NO_FRAMES });
    });
  });
});
