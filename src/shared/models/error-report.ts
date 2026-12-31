export const ERROR_REPORTS_ADDRESS = "/api/errors";

export const ERROR_REPORT_KINDS = {
  crash: "crash",
  uncaughtError: "uncaught-error",
  suspicion: "suspicion",
  didNotStart: "did-not-start",
} as const;

export const ERROR_REPORT_PAGES = {
  finder: "finder",
  build: "build",
  welcome: "welcome",
  privacy: "privacy",
  terms: "terms",
  contact: "contact",
  credits: "credits",
  articles: "articles",
  oops: "oops",
  goodbye: "goodbye",
  other: "other",
  guide: "guide",
  character: "character",
  sharedBuild: "shared-build",
  maxrollGuide: "maxroll-guide",
  background: "background",
} as const;

export const ERROR_REPORT_CAPS = {
  mostPerPageLoad: 20,
  mostPerBatch: 20,
  mostBytes: 65_536,
  mostMessageCharacters: 200,
  mostFrames: 10,
  mostFrameCharacters: 120,
  mostWordCharacters: 80,
} as const;

export type ErrorReportPage = (typeof ERROR_REPORT_PAGES)[keyof typeof ERROR_REPORT_PAGES];

export type OnAPage = { readonly page: ErrorReportPage; readonly version: string };

export type ThrownReport = OnAPage & {
  readonly kind: typeof ERROR_REPORT_KINDS.crash | typeof ERROR_REPORT_KINDS.uncaughtError;
  readonly name: string;
  readonly message: string;
  readonly frames: readonly string[];
};

export type SuspicionReport = OnAPage & {
  readonly kind: typeof ERROR_REPORT_KINDS.suspicion;
  readonly source: string;
  readonly reason: string;
};

export type DidNotStartReport = OnAPage & { readonly kind: typeof ERROR_REPORT_KINDS.didNotStart };

export type ErrorReport = ThrownReport | SuspicionReport | DidNotStartReport;

export type ErrorReportBatch = { readonly reports: readonly ErrorReport[] };
