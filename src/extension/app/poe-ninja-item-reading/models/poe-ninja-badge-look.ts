import { BADGE_CORNERS, type BadgeLook, TOOLTIP_ALIGNMENTS } from "../../almost-badges/models/badge-look.ts";


export const POE_NINJA_BADGE_LOOK: BadgeLook = {
  corner: BADGE_CORNERS.bottomRight,
  tooltip: {
    alignment: TOOLTIP_ALIGNMENTS.endingAtThePillsRightEdge,
    ground: "rgb(19 26 32)",
    ink: "rgb(229 232 235)",
    border: "1px solid rgb(63 77 90)",
    radius: "3.75px",
    font: '400 11.25px/15.75px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif',
    padding: "3.75px 7.5px",
  },
};
