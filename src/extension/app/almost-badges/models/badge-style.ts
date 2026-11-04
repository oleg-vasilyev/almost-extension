export const BADGE_CLASSES = {
  badge: "almost-guide-badge",
  roomy: "almost-guide-badge-roomy",
  pill: "almost-guide-badge-pill",
  icon: "almost-guide-badge-icon",
  letter: "almost-guide-badge-letter",
  word: "almost-guide-badge-word",
  text: "almost-guide-badge-text",
  tooltip: "almost-guide-badge-tooltip",
} as const;

export const PILL_INSET_FROM_THE_TILE_IN_PIXELS = 3;

const REACH_PAST_THE_PILL_IN_PIXELS = 9;

const ICON_IN_PIXELS = 22;

const SPACE_AFTER_THE_WORD_IN_PIXELS = 4;

const WORD_TUCKED_UNDER_THE_A_IN_PIXELS = 7;

const SPACE_BEFORE_THE_A_IN_PIXELS = 2;

export const GROWN_LETTER_A_IN_PIXELS = SPACE_BEFORE_THE_A_IN_PIXELS + ICON_IN_PIXELS - WORD_TUCKED_UNDER_THE_A_IN_PIXELS;

const WIDEST_WORD_IN_PIXELS = 144;

const TOOLTIP_GAP_IN_PIXELS = 4;

const BADGE_ABOVE_THE_TILE = 1;

export const DISPLAY_FONT = "Almost Cinzel";

const GOLD = "#c9a24a";

const GOLD_GLOW = "rgb(201 162 74 / 45%)";

const PAGE = "#0b0a09";

const CREAM = "#efe6d0";

const MOBALYTICS_TOOLTIP_GROUND = "rgb(84 78 122)";

const MOBALYTICS_TOOLTIP_INK = "#fff";

const { badge, roomy, pill, icon, letter, word, text, tooltip } = BADGE_CLASSES;

const POINTED_PILL = `.${badge}:hover .${pill},.${badge}:focus-visible .${pill}`;

const GROWN_PILL = `:hover>.${badge}.${roomy} .${pill},.${badge}.${roomy}:focus-visible .${pill}`;

const GROWN_ICON = `:hover>.${badge}.${roomy} .${icon},.${badge}.${roomy}:focus-visible .${icon}`;

const GROWN_LETTER = `:hover>.${badge}.${roomy} .${letter},.${badge}.${roomy}:focus-visible .${letter}`;

const GROWN_WORD = `:hover>.${badge}.${roomy} .${word},.${badge}.${roomy}:focus-visible .${word}`;

export const THE_BADGE_STYLE = [
  `.${badge}{position:absolute;top:0;right:0;z-index:${BADGE_ABOVE_THE_TILE};display:flex;box-sizing:border-box;`,
  `padding:${PILL_INSET_FROM_THE_TILE_IN_PIXELS}px ${PILL_INSET_FROM_THE_TILE_IN_PIXELS}px ${REACH_PAST_THE_PILL_IN_PIXELS}px ${REACH_PAST_THE_PILL_IN_PIXELS}px;`,
  "cursor:pointer;line-height:0;text-decoration:none}",
  `.${badge}:focus-visible{outline:none}`,
  `.${badge}:focus-visible .${pill}{outline:2px solid ${CREAM};outline-offset:2px}`,
  `.${pill}{position:relative;display:flex;align-items:center;box-sizing:border-box;border:1px solid transparent;`,
  "border-radius:4px;white-space:nowrap;transition:border-color .12s,box-shadow .12s}",
  `.${icon},.${letter}{flex:none;width:${ICON_IN_PIXELS}px;height:${ICON_IN_PIXELS}px;max-width:none;padding:0}`,
  `.${icon}{display:block;margin:0}`,
  `.${letter}{display:none;margin:0 -${WORD_TUCKED_UNDER_THE_A_IN_PIXELS}px 0 ${SPACE_BEFORE_THE_A_IN_PIXELS}px}`,
  `.${word}{display:block;max-width:0;overflow:hidden;color:${GOLD};`,
  `font:700 10.88px/1 "${DISPLAY_FONT}","Palatino Linotype",palatino,georgia,serif;letter-spacing:.03em}`,
  `.${text}{display:block;width:max-content;padding-right:${SPACE_AFTER_THE_WORD_IN_PIXELS}px}`,
  `${POINTED_PILL},${GROWN_PILL}{border-color:${GOLD};box-shadow:0 0 12px ${GOLD_GLOW}}`,
  `${GROWN_PILL}{background:${PAGE}}`,
  `${GROWN_ICON}{display:none}`,
  `${GROWN_LETTER}{display:block}`,
  `${GROWN_WORD}{max-width:${WIDEST_WORD_IN_PIXELS}px;transition:max-width .16s ease-out}`,
  `.${tooltip}{position:absolute;left:50%;bottom:calc(100% + ${TOOLTIP_GAP_IN_PIXELS}px);transform:translateX(-50%);display:none;`,
  `padding:4px 8px;border-radius:6px;background:${MOBALYTICS_TOOLTIP_GROUND};color:${MOBALYTICS_TOOLTIP_INK};`,
  "font:400 12px/20px Roboto,sans-serif;letter-spacing:normal;white-space:nowrap;pointer-events:none}",
  `.${badge}:hover .${tooltip},.${badge}:focus-visible .${tooltip}{display:block}`,
  `@media (prefers-reduced-motion:reduce){${GROWN_WORD}{transition:none}}`,
].join("");
