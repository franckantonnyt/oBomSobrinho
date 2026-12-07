"use client";

import { useEffect } from "react";
import { atenda } from "@/content/atenda";
import {
  decorateSignupHref,
  isSignupHref,
  pickAttribution,
  resolveAttribution,
  type Attribution as AttributionParams,
} from "@/lib/attribution";

const STORAGE_KEY = "obs-attribution";

function readFirstLanding(): AttributionParams | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (pickAttribution(new URLSearchParams(JSON.parse(raw) as Record<string, string>).toString())) : null;
  } catch {
    return null;
  }
}

function rememberFirstLanding(found: AttributionParams) {
  try {
    if (Object.keys(found).length > 0 && !sessionStorage.getItem(STORAGE_KEY)) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found));
    }
  } catch {
    /* storage blocked: the current URL still works for this page view */
  }
}

/** Forwards the ad parameters (utm_*, gclid, fbclid) to every link to the app's signup, so the signup knows
 *  which ad brought the visitor. It is only our own link, so it works with or without cookie consent.
 *  Mounted always (no measurement ID needed). Renders nothing. */
export function Attribution() {
  useEffect(() => {
    rememberFirstLanding(pickAttribution(location.search));

    const attribution = () => resolveAttribution(location.search, readFirstLanding());

    const decorate = (a: HTMLAnchorElement) => {
      const raw = a.getAttribute("href");
      if (!raw || !isSignupHref(raw, atenda.signupUrl)) return;
      const next = decorateSignupHref(raw, atenda.signupUrl, attribution());
      if (next !== raw) a.setAttribute("href", next);
    };
    const decorateAll = () => document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach(decorate);

    decorateAll();

    // Links mount and unmount with the page (client navigation, scenes): keep them covered.
    let frame = 0;
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(decorateAll);
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });

    // Safety net: the link is final before the browser follows it, even on a middle click or "open in new tab".
    const onPointer = (e: Event) => {
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (a) decorate(a);
    };
    const events = ["click", "auxclick", "contextmenu"] as const;
    events.forEach((n) => document.addEventListener(n, onPointer, true));

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      events.forEach((n) => document.removeEventListener(n, onPointer, true));
    };
  }, []);

  return null;
}
