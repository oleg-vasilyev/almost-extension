import type { BadgeHost } from "../../models/badge-hosts.ts";


export const theSameHostsAreOffered = (lastDrawn: readonly string[] | null, hosts: readonly Pick<BadgeHost, "key">[]): boolean =>
  lastDrawn !== null && lastDrawn.length === hosts.length && lastDrawn.every((key, index) => key === (hosts[index]?.key ?? null));
