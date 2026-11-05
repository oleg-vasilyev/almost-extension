import { A_GUIDES_ADDRESS } from "../models/guide-address.ts";


export interface GuideVisits {
  scanned(tradeLinksFound: number): void;
  stop(): void;
}

interface GuideVisit {
  readonly address: string;
  sawATradeLink: boolean;
  judged: boolean;
}

const THE_PAGE_GOING_AWAY = "pagehide";

const NO_TRADE_LINK = 0;

export const suspectAGuideWithoutTradeLinks = (view: Window, suspect: () => void): GuideVisits => {
  let visit = visitOf(view);
  const judgeThisVisit = (): void => {
    judge(visit, suspect);
  };

  view.addEventListener(THE_PAGE_GOING_AWAY, judgeThisVisit);

  return {
    scanned: (tradeLinksFound) => {
      if (view.location.pathname !== visit.address) {
        judge(visit, suspect);
        visit = visitOf(view);
      }

      visit.sawATradeLink ||= tradeLinksFound > NO_TRADE_LINK;
    },
    stop: () => {
      view.removeEventListener(THE_PAGE_GOING_AWAY, judgeThisVisit);
    },
  };
};

const visitOf = (view: Window): GuideVisit => ({ address: view.location.pathname, sawATradeLink: false, judged: false });

const judge = (visit: GuideVisit, suspect: () => void): void => {
  if (visit.judged || visit.sawATradeLink || !A_GUIDES_ADDRESS.test(visit.address)) {
    return;
  }

  visit.judged = true;
  suspect();
};
