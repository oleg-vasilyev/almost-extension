export interface OutcomeLines {
  readonly reloadLine: HTMLElement;
  readonly heardLine: HTMLElement;
  readonly reducedMotion: boolean;
}

export interface ToggleOutcome {
  readonly reload: string | null;
  readonly heard: string;
}

const RISES_FOR_MS = 750;

const STAYS_FOR_MS = 4000;

const FADES_FOR_MS = 400;

const SHOWN_FOR_MS = RISES_FOR_MS + STAYS_FOR_MS + FADES_FOR_MS;

const RISES_FROM = "translateY(6px)";

const STANDS = "none";

const THE_SITES_ARRIVAL = "cubic-bezier(0.16, 1, 0.3, 1)";

const A_FADE = "ease-out";

const HIDDEN = 0;

const SHOWN = 1;

const risenAt = RISES_FOR_MS / SHOWN_FOR_MS;

const fadingFrom = (RISES_FOR_MS + STAYS_FOR_MS) / SHOWN_FOR_MS;

const ARRIVES_STAYS_AND_FADES: Keyframe[] = [
  { offset: 0, opacity: HIDDEN, transform: RISES_FROM, easing: THE_SITES_ARRIVAL },
  { offset: risenAt, opacity: SHOWN, transform: STANDS },
  { offset: fadingFrom, opacity: SHOWN, transform: STANDS, easing: A_FADE },
  { offset: 1, opacity: HIDDEN, transform: STANDS },
];

const APPEARS_STAYS_AND_GOES: Keyframe[] = [
  { offset: 0, opacity: SHOWN },
  { offset: fadingFrom, opacity: SHOWN },
  { offset: fadingFrom, opacity: HIDDEN },
  { offset: 1, opacity: HIDDEN },
];

export const tellTheOutcome = (lines: OutcomeLines, outcome: ToggleOutcome): void => {
  lines.heardLine.textContent = "";
  lines.heardLine.textContent = outcome.heard;

  if (outcome.reload !== null) {
    showTheReloadLine(lines, outcome.reload);
  }
};

const showTheReloadLine = (lines: OutcomeLines, line: string): void => {
  for (const running of lines.reloadLine.getAnimations()) {
    running.cancel();
  }

  lines.reloadLine.textContent = line;
  lines.reloadLine.animate(lines.reducedMotion ? APPEARS_STAYS_AND_GOES : ARRIVES_STAYS_AND_FADES, { duration: SHOWN_FOR_MS });
};
