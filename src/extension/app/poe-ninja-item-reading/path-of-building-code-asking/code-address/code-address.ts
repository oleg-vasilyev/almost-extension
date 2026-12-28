import type { PageWindow } from "../../../almost-badges/models/page-window.ts";
import { A_SHARED_BUILDS_ADDRESS } from "../../models/shared-build-address.ts";
import { ANSWER_FORMS, type AnswerForm } from "../models/answer-forms.ts";


export interface CodeAddress {
  readonly href: string;
  readonly form: AnswerForm;
}

export const codeAddressOf = (view: PageWindow): CodeAddress | null => {
  const { origin, pathname } = view.location;
  const [, sharedBuild = null] = A_SHARED_BUILDS_ADDRESS.exec(pathname) ?? [];

  return sharedBuild === null
    ? besideTheCharactersData(view, origin)
    : { href: `${origin}/poe2/pob/raw/${sharedBuild}`, form: ANSWER_FORMS.text };
};

const A_CHARACTERS_DATA = /^(\/api\/protected\/characters\/poe2\/builds\/[^/]+\/)character$/u;

const besideTheCharactersData = (view: PageWindow, origin: string): CodeAddress | null =>
  view.performance
    .getEntriesByType("resource")
    .map(({ name }) => new URL(name))
    .filter((asked) => asked.origin === origin)
    .flatMap(({ pathname, search }) => {
      const [, folder = null] = A_CHARACTERS_DATA.exec(pathname) ?? [];

      return folder === null ? [] : [{ href: `${origin}${folder}pob-export${search}`, form: ANSWER_FORMS.json }];
    })
    .at(THE_LATEST) ?? null;

const THE_LATEST = -1;
