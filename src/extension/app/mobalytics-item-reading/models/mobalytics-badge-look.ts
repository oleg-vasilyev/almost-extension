import { BADGE_CORNERS, type BadgeLook, TOOLTIP_ALIGNMENTS } from "../../almost-badges/models/badge-look.ts";


export const MOBALYTICS_BADGE_LOOK: BadgeLook = {
  corner: BADGE_CORNERS.topRight,
  tooltip: {
    alignment: TOOLTIP_ALIGNMENTS.centredOverThePill,
    ground: "rgb(84 78 122)",
    ink: "#fff",
    border: "none",
    radius: "6px",
    font: "400 12px/20px Roboto,sans-serif",
    padding: "4px 8px",
  },
};
