import { THE_GOODBYE_PATH } from "../models/goodbye-path.ts";


export const goodbyeAddressFor = (site: string, version: string): string => `${site}/${THE_GOODBYE_PATH}#${version}`;

export const isAnExtensionVersion = (text: string): boolean => ONE_TO_FOUR_NUMBERS_AND_DOTS.test(text);

const ONE_TO_FOUR_NUMBERS_AND_DOTS = /^\d{1,5}(?:\.\d{1,5}){0,3}$/u;
