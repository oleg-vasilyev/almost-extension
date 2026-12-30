import {
  BADGE_CLASSES,
  DISPLAY_FONT,
  ICON_IN_PIXELS,
  PILL_INSET_FROM_THE_TILE_IN_PIXELS,
  SPACE_BEFORE_THE_A_IN_PIXELS,
  WORD_TUCKED_UNDER_THE_A_IN_PIXELS,
} from "../models/badge-parts.ts";
import { BADGE_CORNERS, type BadgeCorner, type BadgeLook, TOOLTIP_ALIGNMENTS, type TooltipAlignment, type TooltipLook } from "../models/badge-look.ts";


const REACH_PAST_THE_PILL_IN_PIXELS = 9;

const SPACE_AFTER_THE_WORD_IN_PIXELS = 4;

const WIDEST_WORD_IN_PIXELS = 144;

const TOOLTIP_GAP_IN_PIXELS = 4;

const BADGE_ABOVE_THE_TILE = 1;

const GOLD = "#c9a24a";

const GOLD_GLOW = "rgb(201 162 74 / 45%)";

const PAGE = "#0b0a09";

const CREAM = "#efe6d0";

const { badge, roomy, asking, pill, icon, letter, word, text, tooltip } = BADGE_CLASSES;

const POINTED_PILL = `.${badge}:hover .${pill},.${badge}:focus-visible .${pill}`;

const GROWN_PILL = `:hover>.${badge}.${roomy} .${pill},.${badge}.${roomy}:focus-visible .${pill}`;

const GROWN_ICON = `:hover>.${badge}.${roomy} .${icon},.${badge}.${roomy}:focus-visible .${icon}`;

const GROWN_LETTER = `:hover>.${badge}.${roomy} .${letter},.${badge}.${roomy}:focus-visible .${letter}`;

const GROWN_WORD = `:hover>.${badge}.${roomy} .${word},.${badge}.${roomy}:focus-visible .${word}`;

export const badgeStyleOf = (look: BadgeLook): string =>
  [
    cornerRuleOf(look.corner),
    `.${badge}.${asking}{cursor:progress}`,
    `.${badge}:focus-visible{outline:none}`,
    `.${badge}:focus-visible .${pill}{outline:2px solid ${CREAM};outline-offset:2px}`,
    `.${pill}{position:relative;display:flex;align-items:center;box-sizing:border-box;border:1px solid transparent;`,
    "border-radius:4px;white-space:nowrap;transition:border-color .12s,box-shadow .12s}",
    `.${icon},.${letter}{flex:none;width:${ICON_IN_PIXELS}px;height:${ICON_IN_PIXELS}px;max-width:none;padding:0}`,
    `.${icon}{display:block;margin:0}`,
    `.${badge} .${letter}{display:none;margin:0 -${WORD_TUCKED_UNDER_THE_A_IN_PIXELS}px 0 ${SPACE_BEFORE_THE_A_IN_PIXELS}px}`,
    `.${word}{display:block;max-width:0;overflow:hidden;color:${GOLD};`,
    `font:700 10.88px/1 "${DISPLAY_FONT}","Palatino Linotype",palatino,georgia,serif;letter-spacing:.03em}`,
    `.${text}{display:block;width:max-content;padding-right:${SPACE_AFTER_THE_WORD_IN_PIXELS}px}`,
    `${POINTED_PILL},${GROWN_PILL}{border-color:${GOLD};box-shadow:0 0 12px ${GOLD_GLOW}}`,
    `${GROWN_PILL}{background:${PAGE}}`,
    `${GROWN_ICON}{display:none}`,
    `${GROWN_LETTER}{display:block}`,
    `${GROWN_WORD}{max-width:${WIDEST_WORD_IN_PIXELS}px;transition:max-width .16s ease-out}`,
    tooltipRuleOf(look.tooltip),
    `.${badge}:hover .${tooltip},.${badge}:focus-visible .${tooltip}{display:block}`,
    `@media (prefers-reduced-motion:reduce){${GROWN_WORD}{transition:none}}`,
  ].join("");

const cornerRuleOf = (corner: BadgeCorner): string => {
  const inset = `${PILL_INSET_FROM_THE_TILE_IN_PIXELS}px`;
  const reach = `${REACH_PAST_THE_PILL_IN_PIXELS}px`;

  switch (corner) {
    case BADGE_CORNERS.topRight:
      return badgeRuleAt("top:0;right:0", `${inset} ${inset} ${reach} ${reach}`);
    case BADGE_CORNERS.bottomRight:
      return badgeRuleAt("bottom:0;right:0", `${reach} ${inset} ${inset} ${reach}`);
  }
};

const badgeRuleAt = (offsets: string, padding: string): string =>
  [
    `.${badge}{position:absolute;${offsets};z-index:${BADGE_ABOVE_THE_TILE};display:flex;box-sizing:border-box;`,
    `padding:${padding};`,
    "cursor:pointer;line-height:0;text-decoration:none!important}",
  ].join("");

const tooltipOffsetsOf = (alignment: TooltipAlignment): string => {
  switch (alignment) {
    case TOOLTIP_ALIGNMENTS.centredOverThePill:
      return "left:50%;transform:translateX(-50%);";
    case TOOLTIP_ALIGNMENTS.endingAtThePillsRightEdge:
      return "right:0;";
  }
};

const tooltipRuleOf = (look: TooltipLook): string =>
  [
    `.${tooltip}{position:absolute;${tooltipOffsetsOf(look.alignment)}bottom:calc(100% + ${TOOLTIP_GAP_IN_PIXELS}px);display:none;`,
    `padding:${look.padding};border:${look.border};border-radius:${look.radius};background:${look.ground};color:${look.ink};`,
    `font:${look.font};letter-spacing:normal;white-space:nowrap;pointer-events:none}`,
  ].join("");
