export interface ToolbarButtonNeeds {
  readonly clicks: { readonly addListener: (listener: () => void) => void };
  readonly openTab: (address: string) => Promise<unknown>;
  readonly site: string;
}

export const openTheSiteOnEveryClick = ({ clicks, openTab, site }: ToolbarButtonNeeds): void => {
  clicks.addListener(() => {
    void openTab(site);
  });
};
