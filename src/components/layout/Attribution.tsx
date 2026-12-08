"use client";

import { useEffect } from "react";
import { atenda } from "@/content/atenda";
import {
  decorateSignupHref,
  pickAttribution,
  resolveAttribution,
  type Attribution as AttributionParams,
} from "@/lib/attribution";

/** First landing of the session, kept as a query string (only the whitelisted params). */
const STORAGE_KEY = "obs-attribution";

function readFirstLanding(): AttributionParams | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? pickAttribution(raw) : null;
  } catch {
    return null;
  }
}

function rememberFirstLanding(found: AttributionParams) {
  try {
    if (Object.keys(found).length > 0 && !sessionStorage.getItem(STORAGE_KEY)) {
      sessionStorage.setItem(STORAGE_KEY, new URLSearchParams(found).toString());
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

    const decorate = (a: HTMLAnchorElement, params: AttributionParams) => {
      const raw = a.getAttribute("href");
      if (!raw) return;
      const next = decorateSignupHref(raw, atenda.signupUrl, params);
      if (next !== raw) a.setAttribute("href", next);
    };
    const decorateAll = () => {
      const params = attribution();
      document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => decorate(a, params));
    };

    decorateAll();

    // Links mount and unmount with the page (client navigation, scenes): keep them covered. The scenes mutate the
    // DOM all the time, so only a new link or an href change triggers a pass.
    const touchesLinks = (records: MutationRecord[]) =>
      records.some(
        (r) =>
          r.type === "attributes" ||
          Array.from(r.addedNodes).some(
            (n) => n instanceof Element && (n.matches("a[href]") || n.querySelector("a[href]") !== null),
          ),
      );
    let frame = 0;
    const observer = new MutationObserver((records) => {
      if (!touchesLinks(records)) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        decorateAll();
        observer.takeRecords(); // our own href writes: already covered by the pass that made them
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });

    // Safety net: the link is final before the browser follows it, even on a middle click or "open in new tab".
    const onPointer = (e: Event) => {
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (a) decorate(a, attribution());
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
