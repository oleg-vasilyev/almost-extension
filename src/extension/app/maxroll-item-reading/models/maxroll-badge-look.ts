import { BADGE_CORNERS, type BadgeLook, TOOLTIP_ALIGNMENTS } from "../../almost-badges/models/badge-look.ts";


export const MAXROLL_BADGE_LOOK: BadgeLook = {
  corner: BADGE_CORNERS.bottomRight,
  tooltip: {
    alignment: TOOLTIP_ALIGNMENTS.endingAtThePillsRightEdge,
    ground: "rgb(18 18 18)",
    ink: "rgb(218 218 218)",
    border: "1px solid rgb(43 44 44)",
    radius: "9px",
    font: '600 11px/16px "Source Sans 3", "Source Sans Pro", "Segoe UI", sans-serif',
    padding: "4px 8px",
  },
};
