import { prefersReducedMotion } from "@/lib/motion";

import { flightTransform } from "./flight";

const INTRO_NAME_COLOUR = "#fff";
const HEADER_NAME_COLOUR = "#000";

export type FlightParts = {
  logo: HTMLElement;
  nameStrip: HTMLElement;
  name: SVGSVGElement;
  headerLogo: Element;
  headerName: Element;
};

export function flyToHeaderLogo(parts: FlightParts, timing: KeyframeAnimationOptions): Animation[] {
  if (prefersReducedMotion())
    return [fadeOut(parts.logo, timing), fadeOut(parts.nameStrip, timing)];
  return [
    flyOnto(parts.logo, parts.headerLogo, timing),
    flyOnto(parts.nameStrip, parts.headerName, timing),
    parts.name.animate([{ color: INTRO_NAME_COLOUR }, { color: HEADER_NAME_COLOUR }], timing),
  ];
}

function flyOnto(element: Element, target: Element, timing: KeyframeAnimationOptions): Animation {
  const landing = flightTransform(element.getBoundingClientRect(), target.getBoundingClientRect());
  return element.animate([{ transform: "none" }, { transform: landing }], timing);
}

function fadeOut(element: Element, timing: KeyframeAnimationOptions): Animation {
  return element.animate([{ opacity: 1 }, { opacity: 0 }], timing);
}

export function startOnIntroClockAndReturnStop(
  flight: Animation[],
  clock: Animation | undefined,
  overlay: HTMLElement,
) {
  let isStopped = false;
  void clock?.ready.then(() => {
    if (isStopped) return;
    for (const animation of flight) animation.startTime = clock.startTime;
    announceFlightIsReady(overlay);
  });
  return () => {
    isStopped = true;
    for (const animation of flight) animation.cancel();
  };
}

function announceFlightIsReady(overlay: HTMLElement) {
  overlay.dataset.flight = "ready";
}
