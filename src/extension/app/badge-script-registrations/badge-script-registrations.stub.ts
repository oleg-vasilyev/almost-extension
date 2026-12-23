import { vi } from "vitest";
import type { BadgeScripting, RegisteredScript } from "./badge-script-registrations.ts";


export class BadgeScriptingStub implements BadgeScripting {
  public registerSpy = vi.fn<(scripts: RegisteredScript[]) => void>();

  public updateSpy = vi.fn<(scripts: RegisteredScript[]) => void>();

  public unregisterSpy = vi.fn<(ids: string[]) => void>();

  public held: RegisteredScript[];

  public stillRegistering: RegisteredScript[];

  public constructor(held: RegisteredScript[] = [], stillRegistering: RegisteredScript[] = []) {
    this.held = held;
    this.stillRegistering = stillRegistering;
  }

  public finishRegistering(): void {
    this.held = [...this.held, ...this.stillRegistering];
    this.stillRegistering = [];
  }

  public getRegisteredContentScripts(): Promise<RegisteredScript[]> {
    return Promise.resolve([...this.held]);
  }

  public registerContentScripts(scripts: RegisteredScript[]): Promise<void> {
    this.registerSpy(scripts);

    const twice = scripts.find((script) => [...this.held, ...this.stillRegistering].some((known) => known.id === script.id)) ?? null;

    if (twice !== null) {
      return Promise.reject(new Error(`Duplicate script ID '${twice.id}'`));
    }

    this.held = [...this.held, ...scripts];

    return Promise.resolve();
  }

  public updateContentScripts(scripts: RegisteredScript[]): Promise<void> {
    this.updateSpy(scripts);

    const missing = scripts.find((script) => !this.held.some((held) => held.id === script.id)) ?? null;

    if (missing !== null) {
      return Promise.reject(new Error(`Content script with ID '${missing.id}' does not exist`));
    }

    this.held = this.held.map((held) => scripts.find((script) => script.id === held.id) ?? held);

    return Promise.resolve();
  }

  public unregisterContentScripts(filter: { ids: string[] }): Promise<void> {
    this.unregisterSpy(filter.ids);

    const missing = filter.ids.find((id) => !this.held.some((held) => held.id === id)) ?? null;

    if (missing !== null) {
      return Promise.reject(new Error(`Content script with ID '${missing}' does not exist`));
    }

    this.held = this.held.filter((held) => !filter.ids.includes(held.id));

    return Promise.resolve();
  }
}
