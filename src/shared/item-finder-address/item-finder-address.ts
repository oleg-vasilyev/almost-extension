export const THE_TRADE_LINK_PARAMETER: string = "trade";

export const itemFinderAddressFor = (site: string, tradeLink: string): string =>
  `${site}/?${THE_TRADE_LINK_PARAMETER}=${encodeURIComponent(tradeLink)}`;
