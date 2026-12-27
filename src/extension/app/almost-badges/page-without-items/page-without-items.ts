export interface PageVisits {
  scanned(itemsSeen: number): void;
  stop(): void;
}

interface PageVisit {
  readonly address: string;
  sawAnItem: boolean;
  judged: boolean;
}

const THE_PAGE_GOING_AWAY = "pagehide";

const NO_ITEM = 0;

const A_PAGE_LOAD = "navigation";

const THE_LOWEST_REFUSING_STATUS = 400;

export const suspectAPageWithoutItems = (view: Window, itemPages: RegExp, suspect: () => void): PageVisits => {
  let visit = { ...visitOf(view), judged: wasRefused(view) };
  const judgeThisVisit = (): void => {
    judge(visit, itemPages, suspect);
  };

  view.addEventListener(THE_PAGE_GOING_AWAY, judgeThisVisit);

  return {
    scanned: (itemsSeen) => {
      if (view.location.pathname !== visit.address) {
        judge(visit, itemPages, suspect);
        visit = visitOf(view);
      }

      visit.sawAnItem ||= itemsSeen > NO_ITEM;
    },
    stop: () => {
      view.removeEventListener(THE_PAGE_GOING_AWAY, judgeThisVisit);
    },
  };
};

const wasRefused = (view: Window): boolean =>
  view.performance.getEntriesByType(A_PAGE_LOAD).some((load) => "responseStatus" in load && Number(load.responseStatus) >= THE_LOWEST_REFUSING_STATUS);

const visitOf = (view: Window): PageVisit => ({ address: view.location.pathname, sawAnItem: false, judged: false });

const judge = (visit: PageVisit, itemPages: RegExp, suspect: () => void): void => {
  if (visit.judged || visit.sawAnItem || !itemPages.test(visit.address)) {
    return;
  }

  visit.judged = true;
  suspect();
};
