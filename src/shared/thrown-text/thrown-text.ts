import { ERROR_REPORT_CAPS } from "../models/error-report.ts";
import { THE_FIREFOX_EXTENSIONS_SCHEME } from "../models/extension-origin.ts";


export type ThrownText = { readonly name: string; readonly message: string; readonly frames: readonly string[] };

const NOT_AN_ERROR = "NotAnError";

const UNPRINTABLE = "unprintable";

const AN_ADDRESS = /\b(https?:\/\/[^/?#\s"'`]+)[^\s"'`]*/gu;

const A_FRAMES_FILE_AND_PLACE = /\/(?<place>[^/?#\s()]+\.js)(?:\?[^:\s()]*)?(?<lineAndColumn>:\d+:\d+)/u;

export const thrownTextOf = (error: unknown, origin: string): ThrownText => {
  if (!(error instanceof Error)) {
    return { name: NOT_AN_ERROR, message: messageOf(printed(error)), frames: [] };
  }

  return {
    name: cut(error.name, ERROR_REPORT_CAPS.mostWordCharacters),
    message: messageOf(error.message),
    frames: ownFramesOf(error.stack ?? "", origin),
  };
};

const A_FIREFOX_INSTALLS_ADDRESS = new RegExp(`\\b${THE_FIREFOX_EXTENSIONS_SCHEME}[^\\s"'\`]*`, "gu");

const messageOf = (text: string): string =>
  cut(text.replace(AN_ADDRESS, "$1").replace(A_FIREFOX_INSTALLS_ADDRESS, THE_FIREFOX_EXTENSIONS_SCHEME), ERROR_REPORT_CAPS.mostMessageCharacters);

const ownFramesOf = (stack: string, origin: string): readonly string[] =>
  stack
    .split("\n")
    .filter((line) => line.includes(`${origin}/`))
    .flatMap((line) => {
      const { place = null, lineAndColumn = "" } = A_FRAMES_FILE_AND_PLACE.exec(line)?.groups ?? {};

      return place === null ? [] : [cut(`${place}${lineAndColumn}`, ERROR_REPORT_CAPS.mostFrameCharacters)];
    })
    .slice(0, ERROR_REPORT_CAPS.mostFrames);

const printed = (thrown: unknown): string => {
  try {
    return String(thrown);
  } catch {
    return UNPRINTABLE;
  }
};

const cut = (text: string, most: number): string => text.slice(0, most);
