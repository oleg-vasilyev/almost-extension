import { beforeEach, describe, expect, it, vi } from "vitest";
import { tellTheOutcome } from "./toggle-outcome.ts";


const NOT_CALLED = 0;

const ONCE = 1;

const FIRST_CALL = 0;

const THE_KEYFRAMES = 0;

const THE_TIMING = 1;

const SHOWN_FOR = 5150;

const RISEN_AT = 750 / SHOWN_FOR;

const FADING_FROM = 4750 / SHOWN_FOR;

const HIDDEN = 0;

const SHOWN = 1;

const FELL_BY = "translateY(6px)";

const STANDING = "none";

const ARRIVING = "cubic-bezier(0.16, 1, 0.3, 1)";

const FADING = "ease-out";

const SECOND_CALL = 1;

const TWICE = 2;

const lineOf = () => {
  const animate = vi.fn<(keyframes: Keyframe[], options: KeyframeAnimationOptions) => void>();
  const getAnimations = vi.fn<() => { cancel: () => void }[]>(() => []);
  const element = Object.assign(document.createElement("p"), { animate, getAnimations });

  return { element, animate, getAnimations };
};

const animationOf = () => ({ cancel: vi.fn<() => void>() });

const keyframesOf = (animate: ReturnType<typeof lineOf>["animate"]): readonly Keyframe[] => animate.mock.calls[FIRST_CALL]?.[THE_KEYFRAMES] ?? [];

describe("tellTheOutcome", () => {
  let reload: ReturnType<typeof lineOf>;
  let heard: HTMLElement;

  beforeEach(() => {
    reload = lineOf();
    heard = document.createElement("p");
  });

  describe("the heard line", () => {
    it("gets what the outcome says was heard", () => {
      tellTheOutcome({ reloadLine: reload.element, heardLine: heard, reducedMotion: false }, { reload: "A reload line", heard: "A heard line" });

      expect(heard.textContent).toBe("A heard line");
    });

    it("gets it too when there is no reload line to show", () => {
      tellTheOutcome({ reloadLine: reload.element, heardLine: heard, reducedMotion: false }, { reload: null, heard: "Heard alone" });

      expect(heard.textContent).toBe("Heard alone");
    });

    it("is cleared and set again for a repeated line, so a screen reader hears it twice", async () => {
      const records: MutationRecord[] = [];
      const observer = new MutationObserver((made) => {
        records.push(...made);
      });
      const lines = { reloadLine: reload.element, heardLine: heard, reducedMotion: false };

      tellTheOutcome(lines, { reload: null, heard: "The same line" });
      observer.observe(heard, { childList: true });
      tellTheOutcome(lines, { reload: null, heard: "The same line" });
      await Promise.resolve();
      observer.disconnect();

      expect(records).toHaveLength(TWICE);
      expect(heard.textContent).toBe("The same line");
    });
  });

  describe("no reload line", () => {
    it("touches nothing on the reload line", () => {
      const running = animationOf();

      reload.element.textContent = "What was there";
      reload.getAnimations.mockReturnValue([running]);

      tellTheOutcome({ reloadLine: reload.element, heardLine: heard, reducedMotion: false }, { reload: null, heard: "Heard" });

      expect(reload.element.textContent).toBe("What was there");
      expect(reload.animate).not.toHaveBeenCalled();
      expect(running.cancel).not.toHaveBeenCalled();
    });
  });

  describe("a reload line", () => {
    it("cancels every running animation before it starts the new one", () => {
      const first = animationOf();
      const second = animationOf();

      reload.getAnimations.mockReturnValue([first, second]);

      tellTheOutcome({ reloadLine: reload.element, heardLine: heard, reducedMotion: false }, { reload: "Reload", heard: "Heard" });

      const animateOrder = reload.animate.mock.invocationCallOrder[FIRST_CALL] ?? NOT_CALLED;

      expect(first.cancel).toHaveBeenCalledTimes(ONCE);
      expect(second.cancel).toHaveBeenCalledTimes(ONCE);
      expect(first.cancel.mock.invocationCallOrder[FIRST_CALL]).toBeLessThan(animateOrder);
      expect(second.cancel.mock.invocationCallOrder[FIRST_CALL]).toBeLessThan(animateOrder);
    });

    it("sets the line's text", () => {
      tellTheOutcome({ reloadLine: reload.element, heardLine: heard, reducedMotion: false }, { reload: "Reload text only this spec names", heard: "Heard" });

      expect(reload.element.textContent).toBe("Reload text only this spec names");
    });

    it("animates once, for the time it arrives, stays and fades", () => {
      tellTheOutcome({ reloadLine: reload.element, heardLine: heard, reducedMotion: false }, { reload: "Reload", heard: "Heard" });

      expect(reload.animate).toHaveBeenCalledTimes(ONCE);
      expect(reload.animate.mock.calls[FIRST_CALL]?.[THE_TIMING]).toEqual({ duration: SHOWN_FOR });
    });

    it("arrives from below and transparent with the site's easing, stands and shows, then fades with ease-out", () => {
      tellTheOutcome({ reloadLine: reload.element, heardLine: heard, reducedMotion: false }, { reload: "Reload", heard: "Heard" });

      expect(keyframesOf(reload.animate)).toEqual([
        { offset: 0, opacity: HIDDEN, transform: FELL_BY, easing: ARRIVING },
        { offset: RISEN_AT, opacity: SHOWN, transform: STANDING },
        { offset: FADING_FROM, opacity: SHOWN, transform: STANDING, easing: FADING },
        { offset: 1, opacity: HIDDEN, transform: STANDING },
      ]);
    });

    it("restarts on a second call, cancelling the animation the first one started", () => {
      const lines = { reloadLine: reload.element, heardLine: heard, reducedMotion: false };
      const started = animationOf();

      tellTheOutcome(lines, { reload: "First", heard: "Heard" });
      reload.getAnimations.mockReturnValue([started]);
      tellTheOutcome(lines, { reload: "Second", heard: "Heard" });

      const cancelledAt = started.cancel.mock.invocationCallOrder[FIRST_CALL] ?? NOT_CALLED;

      expect(started.cancel).toHaveBeenCalledTimes(ONCE);
      expect(cancelledAt).toBeGreaterThan(reload.animate.mock.invocationCallOrder[FIRST_CALL] ?? Number.POSITIVE_INFINITY);
      expect(cancelledAt).toBeLessThan(reload.animate.mock.invocationCallOrder[SECOND_CALL] ?? NOT_CALLED);
      expect(reload.animate).toHaveBeenCalledTimes(TWICE);
      expect(reload.element.textContent).toBe("Second");
    });
  });

  describe("under reduced motion", () => {
    it("shows and goes without moving: no transform, shown to the fade, then gone", () => {
      tellTheOutcome({ reloadLine: reload.element, heardLine: heard, reducedMotion: true }, { reload: "Reload", heard: "Heard" });

      expect(keyframesOf(reload.animate)).toEqual([
        { offset: 0, opacity: SHOWN },
        { offset: FADING_FROM, opacity: SHOWN },
        { offset: FADING_FROM, opacity: HIDDEN },
        { offset: 1, opacity: HIDDEN },
      ]);
    });

    it("lasts as long as the moving one", () => {
      tellTheOutcome({ reloadLine: reload.element, heardLine: heard, reducedMotion: true }, { reload: "Reload", heard: "Heard" });

      expect(reload.animate).toHaveBeenCalledTimes(ONCE);
      expect(reload.animate.mock.calls[FIRST_CALL]?.[THE_TIMING]).toEqual({ duration: SHOWN_FOR });
    });
  });
});
