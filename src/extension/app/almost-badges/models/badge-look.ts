export const BADGE_CORNERS = { topRight: "top-right", bottomRight: "bottom-right" } as const;

export type BadgeCorner = (typeof BADGE_CORNERS)[keyof typeof BADGE_CORNERS];

export const TOOLTIP_ALIGNMENTS = { centredOverThePill: "centred-over-the-pill", endingAtThePillsRightEdge: "ending-at-the-pills-right-edge" } as const;

export type TooltipAlignment = (typeof TOOLTIP_ALIGNMENTS)[keyof typeof TOOLTIP_ALIGNMENTS];

export interface TooltipLook {
  readonly alignment: TooltipAlignment;
  readonly ground: string;
  readonly ink: string;
  readonly border: string;
  readonly radius: string;
  readonly font: string;
  readonly padding: string;
}

export interface BadgeLook {
  readonly corner: BadgeCorner;
  readonly tooltip: TooltipLook;
}
