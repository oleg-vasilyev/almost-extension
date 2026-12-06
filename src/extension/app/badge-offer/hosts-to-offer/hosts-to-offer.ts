import type { BadgeHost } from "../../models/badge-hosts.ts";


export type ContainsOrigins = (permissions: { origins: string[] }) => Promise<boolean>;

export const hostsToOffer = async <Host extends BadgeHost>(hosts: readonly Host[], contains: ContainsOrigins): Promise<readonly Host[]> => {
  const granted = await Promise.all(hosts.map(async (host) => contains({ origins: [...host.origins] })));

  return hosts.filter((_host, index) => !granted[index]);
};
