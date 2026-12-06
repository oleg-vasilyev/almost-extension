import type { Browser } from "wxt/browser";
import type { BadgeHost, BadgeScript } from "../models/badge-hosts.ts";


export type RegisteredScript = Browser.scripting.RegisteredContentScript;

export interface BadgeScripting {
  getRegisteredContentScripts(): Promise<RegisteredScript[]>;
  registerContentScripts(scripts: RegisteredScript[]): Promise<void>;
  updateContentScripts(scripts: RegisteredScript[]): Promise<void>;
  unregisterContentScripts(filter: { ids: string[] }): Promise<void>;
}

export interface BadgeScriptsNeeds {
  readonly scripting: BadgeScripting;
  readonly hosts: readonly BadgeHost[];
}

const NOTHING = 0;

export const holdTheBadgeScripts = async ({ scripting, hosts }: BadgeScriptsNeeds): Promise<void> => {
  const held = await scripting.getRegisteredContentScripts();
  const wanted = hosts.map((host) => host.script);
  const toUnregister = held.filter((script) => !wanted.some((model) => model.id === script.id));
  const toUpdate = wanted.filter((model) => held.some((script) => script.id === model.id && differsFrom(script, model)));
  const toRegister = wanted.filter((model) => !held.some((script) => script.id === model.id));

  if (toUnregister.length > NOTHING) {
    await scripting.unregisterContentScripts({ ids: toUnregister.map((script) => script.id) });
  }

  if (toUpdate.length > NOTHING) {
    await scripting.updateContentScripts(toUpdate.map(registrationOf));
  }

  if (toRegister.length > NOTHING) {
    await scripting.registerContentScripts(toRegister.map(registrationOf));
  }
};

const registrationOf = (model: BadgeScript): RegisteredScript => ({
  id: model.id,
  matches: [...model.matches],
  js: [...model.js],
  runAt: model.runAt,
});

const differsFrom = (held: RegisteredScript, model: BadgeScript): boolean =>
  !sameList(held.matches ?? null, model.matches) || !sameList(held.js ?? null, model.js) || (held.runAt ?? null) !== model.runAt;

const sameList = (held: readonly string[] | null, model: readonly string[]): boolean =>
  held !== null && held.length === model.length && held.every((item, index) => item === model[index]);
