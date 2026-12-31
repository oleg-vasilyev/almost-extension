import { goodbyeAddressFor } from "@almost/shared/goodbye-address/goodbye-address.ts";


export interface UninstallAddressNeeds {
  readonly setUninstallAddress: (address: string) => Promise<void>;
  readonly site: string;
  readonly version: string;
  readonly erred: (error: unknown) => void;
}

export const openTheGoodbyePageOnceRemoved = ({ setUninstallAddress, site, version, erred }: UninstallAddressNeeds): void => {
  setUninstallAddress(goodbyeAddressFor(site, version)).catch(erred);
};
