import { EXTENSION_MARK } from "@almost/shared/models/extension-mark-attribute.ts";


export interface PageRoot {
  readonly dataset: DOMStringMap;
}

export const markThePage = (page: PageRoot): void => {
  page.dataset[EXTENSION_MARK.attribute] = EXTENSION_MARK.present;
};
