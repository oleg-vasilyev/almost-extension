export const BADGE_TOGGLE_STATES = {
  on: "on",
  off: "off",
  requesting: "requesting",
} as const;

export type BadgeToggleState = (typeof BADGE_TOGGLE_STATES)[keyof typeof BADGE_TOGGLE_STATES];
