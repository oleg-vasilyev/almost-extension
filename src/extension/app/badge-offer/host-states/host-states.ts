import type { BadgeHost } from "../../models/badge-hosts.ts";


export type ContainsOrigins = (permissions: { origins: string[] }) => Promise<boolean>;

export interface HostState<Host extends BadgeHost> {
  readonly host: Host;
  readonly on: boolean;
}

export const hostStates = async <Host extends BadgeHost>(hosts: readonly Host[], contains: ContainsOrigins): Promise<readonly HostState<Host>[]> =>
  Promise.all(hosts.map(async (host) => ({ host, on: await contains({ origins: [...host.origins] }) })));
