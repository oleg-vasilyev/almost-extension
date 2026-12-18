import { ERROR_REPORT_PAGES } from "@almost/shared/models/error-report.ts";
import { describe, expect, it } from "vitest";
import { errorReportPageOf } from "./poe-ninja-error-report-page.ts";


const A_CHARACTER = "/poe2/builds/a-league-only-this-spec-names/character/an-account/a-character";

const A_SHARED_BUILD = "/poe2/pob/a1b2c";


describe("errorReportPageOf", () => {
  it.each([A_SHARED_BUILD, `${A_SHARED_BUILD}/`])("names a shared build's page as its own report page, %s among them", (path) => {
    expect(errorReportPageOf(path)).toBe(ERROR_REPORT_PAGES.sharedBuild);
  });

  it.each([A_CHARACTER, "/poe2/builds/a-league-only-this-spec-names", "/poe2/pob", `${A_SHARED_BUILD}/an-extra-part`])(
    "names every other page the script runs on as a character's, %s among them",
    (path) => {
      expect(errorReportPageOf(path)).toBe(ERROR_REPORT_PAGES.character);
    },
  );
});
