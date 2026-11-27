import { afterEach, describe, expect, it } from "vitest";
import { pathOfBuildingCodeIn } from "./path-of-building-code-reading.ts";


const A_CODE = "eNrtXV+z/2+1abQ==";

const fieldWith = (value: string, id = "poe2PobCode"): HTMLInputElement => {
  const field = document.createElement("input");

  field.id = id;
  field.readOnly = true;
  field.value = value;
  document.body.append(field);

  return field;
};

describe("pathOfBuildingCodeIn", () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it("reads the code the guide's Path of Building field holds", () => {
    fieldWith(A_CODE);

    expect(pathOfBuildingCodeIn(document)).toBe(A_CODE);
  });

  it("reads the field's value as it is now, not the value it was rendered with", () => {
    const field = fieldWith("a code of the guide before");

    field.value = A_CODE;

    expect(pathOfBuildingCodeIn(document)).toBe(A_CODE);
  });

  it("cuts the white space around the code", () => {
    fieldWith(`  ${A_CODE}\n`);

    expect(pathOfBuildingCodeIn(document)).toBe(A_CODE);
  });

  it("passes a link in the field as it finds it, for the site to refuse", () => {
    fieldWith("https://pobb.in/a-build");

    expect(pathOfBuildingCodeIn(document)).toBe("https://pobb.in/a-build");
  });

  it("reads nothing from a page without the field", () => {
    expect(pathOfBuildingCodeIn(document)).toBeNull();
  });

  it("reads nothing from an empty field", () => {
    fieldWith("   ");

    expect(pathOfBuildingCodeIn(document)).toBeNull();
  });

  it("reads nothing from another input of the page", () => {
    fieldWith(A_CODE, "a-field-of-another-widget");

    expect(pathOfBuildingCodeIn(document)).toBeNull();
  });
});
