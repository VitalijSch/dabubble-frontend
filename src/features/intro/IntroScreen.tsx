"use client";

import { type RefObject, useEffect, useRef } from "react";

import { Logo, LogoName } from "@/features/brand";

import { type FlightParts, flyToHeaderLogo, startOnIntroClockAndReturnStop } from "./flyToHeader";
import { hasIntroPlayed, markIntroPlayed, rememberIntroStartedIfStorageAllows } from "./played";

const INTRO_CLOCK_ANIMATION_NAME = "intro-hide";
const BACKGROUND_FADE_ANIMATION_NAME = "intro-bg-out";

type IntroRefs = {
  overlay: RefObject<HTMLDivElement | null>;
  logo: RefObject<HTMLDivElement | null>;
  nameStrip: RefObject<HTMLDivElement | null>;
  name: RefObject<SVGSVGElement | null>;
};

export function IntroScreen() {
  const overlay = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const nameStrip = useRef<HTMLDivElement>(null);
  const name = useRef<SVGSVGElement>(null);
  usePlayIntroOnce({ overlay, logo, nameStrip, name });

  return (
    <div
      ref={overlay}
      aria-hidden="true"
      data-intro=""
      data-testid="intro"
      className="animate-intro-hide fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
    >
      <div className="animate-intro-bg-out absolute inset-0 bg-[linear-gradient(1.46deg,#313AE6_1.22%,#797EF3_98.76%)]" />
      <div className="relative aspect-[696/184] w-[min(696px,85vw)]">
        <div
          ref={nameStrip}
          className="animate-intro-reveal absolute top-[33.46%] right-0 bottom-[27.41%] left-[32.18%] overflow-hidden motion-reduce:animate-none"
        >
          <LogoName
            ref={name}
            className="animate-intro-name h-full w-full text-white motion-reduce:animate-none"
          />
        </div>
        <div ref={logo} className="absolute inset-y-0 left-0 z-10 w-[26.87%]">
          <Logo className="animate-intro-logo h-full w-full motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}

function usePlayIntroOnce({ overlay: overlayRef, logo, nameStrip, name }: IntroRefs) {
  useEffect(() => {
    if (hasIntroPlayed()) return;
    rememberIntroStartedIfStorageAllows();

    const overlay = overlayRef.current;
    if (!overlay) return;
    const clock = findCssAnimation(overlay, INTRO_CLOCK_ANIMATION_NAME);
    markPlayedWhenOver(clock);

    const parts = findFlightParts({ logo, nameStrip, name });
    const timing = timingOfBackgroundFade(overlay);
    if (!parts || !timing) return;
    const flight = flyToHeaderLogo(parts, timing);
    return startOnIntroClockAndReturnStop(flight, clock, overlay);
  }, [overlayRef, logo, nameStrip, name]);
}

function findCssAnimation(overlay: HTMLElement, animationName: string): Animation | undefined {
  return overlay
    .getAnimations({ subtree: true })
    .find(
      (animation) => animation instanceof CSSAnimation && animation.animationName === animationName,
    );
}

function markPlayedWhenOver(clock: Animation | undefined) {
  void clock?.finished.then(markIntroPlayed, ignoreCancelledAnimation);
}

function ignoreCancelledAnimation(error: unknown) {
  const isCancelled = error instanceof DOMException && error.name === "AbortError";
  if (!isCancelled) throw error;
}

function findFlightParts(refs: Omit<IntroRefs, "overlay">): FlightParts | undefined {
  const header = document.querySelector("[data-intro-target]");
  const logo = refs.logo.current;
  const nameStrip = refs.nameStrip.current;
  const name = refs.name.current;
  const headerLogo = header?.querySelector('[data-brand="logo"]');
  const headerName = header?.querySelector('[data-brand="name"]');
  if (logo && nameStrip && name && headerLogo && headerName) {
    return { logo, nameStrip, name, headerLogo, headerName };
  }
  return undefined;
}

function timingOfBackgroundFade(overlay: HTMLElement): KeyframeAnimationOptions | undefined {
  const fade = findCssAnimation(overlay, BACKGROUND_FADE_ANIMATION_NAME)?.effect;
  if (!(fade instanceof KeyframeEffect)) return undefined;
  return { ...fade.getTiming(), easing: easingCssPutsOnTheKeyframes(fade), fill: "both" };
}

function easingCssPutsOnTheKeyframes(effect: KeyframeEffect): string | undefined {
  return effect.getKeyframes()[0]?.easing;
}
